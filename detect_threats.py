import pandas as pd

# Load the event log we generated
df = pd.read_csv("network_events.csv", parse_dates=["timestamp"])

print(f"Loaded {len(df)} events")
print(df["label"].value_counts())
print(df.head())

# --- Rule 1: Odd-hour access ---

def flag_odd_hour(df):
    """Flag events happening between midnight and 5am."""
    hour = df["timestamp"].dt.hour
    return (hour >= 0) & (hour < 5)

df["flag_odd_hour"] = flag_odd_hour(df)

print(f"\nOdd-hour flags: {df['flag_odd_hour'].sum()} events flagged")

# --- Rule 2: Brute-force detection ---

def flag_bruteforce(df):
    """Flag accounts/IPs with many failed logins within a short time window."""
    flags = pd.Series(False, index=df.index)

    # Only look at failed login attempts
    failed_logins = df[(df["action"] == "login") & (df["status"] == "failed")]

    # Group by source_ip, then check for bursts
    for ip, group in failed_logins.groupby("source_ip"):
        group = group.sort_values("timestamp")
        # If 5+ failed logins happen within a 2-minute window, flag them all
        for i in range(len(group)):
            window_start = group.iloc[i]["timestamp"]
            window_end = window_start + pd.Timedelta(minutes=2)
            in_window = group[(group["timestamp"] >= window_start) & (group["timestamp"] <= window_end)]
            if len(in_window) >= 5:
                flags.loc[in_window.index] = True

    return flags

df["flag_bruteforce"] = flag_bruteforce(df)

print(f"Brute-force flags: {df['flag_bruteforce'].sum()} events flagged")

# --- Rule 3: Data exfiltration ---

def flag_exfiltration(df):
    """Flag file transfers far larger than normal activity."""
    return df["bytes"] > 200000

df["flag_exfiltration"] = flag_exfiltration(df)

print(f"Exfiltration flags: {df['flag_exfiltration'].sum()} events flagged")

# --- Rule 4: Port scan detection ---

def flag_portscan(df):
    """Flag rapid bursts of port_probe actions from the same source."""
    flags = pd.Series(False, index=df.index)
    probes = df[df["action"] == "port_probe"]

    for ip, group in probes.groupby("source_ip"):
        group = group.sort_values("timestamp")
        for i in range(len(group)):
            window_start = group.iloc[i]["timestamp"]
            window_end = window_start + pd.Timedelta(minutes=1)
            in_window = group[(group["timestamp"] >= window_start) & (group["timestamp"] <= window_end)]
            if len(in_window) >= 8:
                flags.loc[in_window.index] = True

    return flags

df["flag_portscan"] = flag_portscan(df)

print(f"Port scan flags: {df['flag_portscan'].sum()} events flagged")

# --- Combine all rules into one verdict ---

df["flagged_by_rules"] = (
    df["flag_odd_hour"] |
    df["flag_bruteforce"] |
    df["flag_exfiltration"] |
    df["flag_portscan"]
)

df["is_actually_attack"] = df["label"] != "normal"

# --- Measure accuracy ---

true_positives = ((df["flagged_by_rules"] == True) & (df["is_actually_attack"] == True)).sum()
false_positives = ((df["flagged_by_rules"] == True) & (df["is_actually_attack"] == False)).sum()
false_negatives = ((df["flagged_by_rules"] == False) & (df["is_actually_attack"] == True)).sum()
true_negatives = ((df["flagged_by_rules"] == False) & (df["is_actually_attack"] == False)).sum()

print("\n--- Rule-Based Detector Performance ---")
print(f"True Positives (correctly caught attacks): {true_positives}")
print(f"False Positives (normal flagged as attack): {false_positives}")
print(f"False Negatives (attacks we missed): {false_negatives}")
print(f"True Negatives (normal correctly ignored): {true_negatives}")

precision = true_positives / (true_positives + false_positives) if (true_positives + false_positives) > 0 else 0
recall = true_positives / (true_positives + false_negatives) if (true_positives + false_negatives) > 0 else 0

print(f"\nPrecision: {precision:.2%}  (of what we flagged, how much was real)")
print(f"Recall: {recall:.2%}  (of real attacks, how much did we catch)")

# Save results with all flags included
df.to_csv("network_events_analyzed.csv", index=False)
print("\nSaved analyzed results to network_events_analyzed.csv")

from sklearn.ensemble import IsolationForest

# --- Prepare numeric features for the ML model ---

ml_df = df.copy()

ml_df["hour"] = ml_df["timestamp"].dt.hour
ml_df["is_failed"] = (ml_df["status"] == "failed").astype(int)

# Count how many times each source_ip appears total - frequency as a feature
ip_counts = ml_df["source_ip"].value_counts()
ml_df["ip_frequency"] = ml_df["source_ip"].map(ip_counts)

# Select the numeric features the model will actually learn from
features = ml_df[["hour", "bytes", "is_failed", "ip_frequency"]]

print(features.head())
print(features.describe())

# --- Train Isolation Forest ---

model = IsolationForest(
    n_estimators=100,      # number of random trees to build
    contamination=0.15,    # our rough guess at what % of data is anomalous
    random_state=42        # reproducibility, same idea as our earlier seed
)

model.fit(features)

# -1 means "anomaly", 1 means "normal" - that's just how sklearn labels it
ml_df["ml_prediction"] = model.predict(features)
ml_df["flagged_by_ml"] = ml_df["ml_prediction"] == -1

print(f"\nML flagged: {ml_df['flagged_by_ml'].sum()} events as anomalous")

# --- Measure ML detector accuracy ---

ml_true_positives = ((ml_df["flagged_by_ml"] == True) & (ml_df["label"] != "normal")).sum()
ml_false_positives = ((ml_df["flagged_by_ml"] == True) & (ml_df["label"] == "normal")).sum()
ml_false_negatives = ((ml_df["flagged_by_ml"] == False) & (ml_df["label"] != "normal")).sum()
ml_true_negatives = ((ml_df["flagged_by_ml"] == False) & (ml_df["label"] == "normal")).sum()

print("\n--- ML (Isolation Forest) Detector Performance ---")
print(f"True Positives: {ml_true_positives}")
print(f"False Positives: {ml_false_positives}")
print(f"False Negatives: {ml_false_negatives}")
print(f"True Negatives: {ml_true_negatives}")

ml_precision = ml_true_positives / (ml_true_positives + ml_false_positives) if (ml_true_positives + ml_false_positives) > 0 else 0
ml_recall = ml_true_positives / (ml_true_positives + ml_false_negatives) if (ml_true_positives + ml_false_negatives) > 0 else 0

print(f"\nML Precision: {ml_precision:.2%}")
print(f"ML Recall: {ml_recall:.2%}")

# --- Breakdown: which attack types did the ML model catch? ---
print("\n--- ML detection rate by attack type ---")
for attack_type in ["attack_bruteforce", "attack_odd_hour", "attack_exfiltration", "attack_portscan"]:
    subset = ml_df[ml_df["label"] == attack_type]
    caught = subset["flagged_by_ml"].sum()
    total = len(subset)
    print(f"{attack_type}: {caught}/{total} caught ({caught/total:.0%})")

# --- New feature: burst count (events from same IP in the last 60 seconds) ---

ml_df = ml_df.sort_values(["source_ip", "timestamp"]).reset_index(drop=True)
ml_df = ml_df.set_index("timestamp")

burst_counts = (
    ml_df.groupby("source_ip")["action"]
    .rolling("60s")
    .count()
)

ml_df["burst_count"] = burst_counts.values - 1  # subtract 1 to exclude the event itself

ml_df = ml_df.reset_index()

print(ml_df[["timestamp", "source_ip", "action", "burst_count"]].head(15))

# Sanity check: look at burst_count for a known attack (portscan/bruteforce should show high numbers)
print("\n--- Burst count sample from attack events ---")
print(ml_df[ml_df["label"].isin(["attack_portscan", "attack_bruteforce"])][["timestamp", "source_ip", "action", "burst_count", "label"]].head(15))

# --- Retrain Isolation Forest with burst_count included ---

features_v2 = ml_df[["hour", "bytes", "is_failed", "ip_frequency", "burst_count"]]

model_v2 = IsolationForest(
    n_estimators=100,
    contamination=0.15,
    random_state=42
)

model_v2.fit(features_v2)
ml_df["ml_prediction_v2"] = model_v2.predict(features_v2)
ml_df["flagged_by_ml_v2"] = ml_df["ml_prediction_v2"] == -1

print(f"\nML v2 flagged: {ml_df['flagged_by_ml_v2'].sum()} events as anomalous")

# --- Score v2 ---
tp2 = ((ml_df["flagged_by_ml_v2"] == True) & (ml_df["label"] != "normal")).sum()
fp2 = ((ml_df["flagged_by_ml_v2"] == True) & (ml_df["label"] == "normal")).sum()
fn2 = ((ml_df["flagged_by_ml_v2"] == False) & (ml_df["label"] != "normal")).sum()

precision_v2 = tp2 / (tp2 + fp2) if (tp2 + fp2) > 0 else 0
recall_v2 = tp2 / (tp2 + fn2) if (tp2 + fn2) > 0 else 0

print(f"\n--- ML v2 (with burst_count) Performance ---")
print(f"True Positives: {tp2}, False Positives: {fp2}, False Negatives: {fn2}")
print(f"Precision: {precision_v2:.2%}")
print(f"Recall: {recall_v2:.2%}")

print("\n--- ML v2 detection rate by attack type ---")
for attack_type in ["attack_bruteforce", "attack_odd_hour", "attack_exfiltration", "attack_portscan"]:
    subset = ml_df[ml_df["label"] == attack_type]
    caught = subset["flagged_by_ml_v2"].sum()
    total = len(subset)
    print(f"{attack_type}: {caught}/{total} caught ({caught/total:.0%})")

ml_df.to_csv("network_events_full_analysis.csv", index=False)
print("\nSaved full analysis to network_events_full_analysis.csv")