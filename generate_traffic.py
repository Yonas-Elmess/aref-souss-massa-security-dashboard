import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import random

# Seed for reproducibility - so the "random" data is the same every time we run it
random.seed(42)
np.random.seed(42)

# --- Our network's "world" ---

sites = {
    "Agadir": "192.168.10.",
    "Inezgane": "192.168.20.",
    "Taroudant": "192.168.30.",
}

# Realistic AREF-style accounts: role + firstname.lastname
# Mirrors typical Moroccan public sector naming (nom.prenom, role-prefixed)
users = [
    ("prof", "hassan.bennani"),
    ("prof", "amina.tazi"),
    ("prof", "omar.fassi"),
    ("admin", "karim.idrissi"),
    ("admin", "rachid.alaoui"),
    ("secretariat", "fatima.chraibi"),
    ("directeur", "abdellah.saidi"),
    ("technicien", "younes.berrada"),
]

# The one destination that matters most: the central database
SERVER_IP = "192.168.100.20"

# Simulation period: 30 days
START_DATE = datetime(2026, 3, 1)
NUM_DAYS = 30

# --- Generate normal ("boring") traffic ---

events = []

def random_time_on_day(day, start_hour=8, end_hour=17):
    """Generate a random timestamp within school hours on a given day."""
    hour = random.randint(start_hour, end_hour)
    minute = random.randint(0, 59)
    second = random.randint(0, 59)
    return day.replace(hour=hour, minute=minute, second=second)

def random_ip(site_prefix):
    """Generate a random device IP within a site's range."""
    return site_prefix + str(random.randint(10, 50))

for day_offset in range(NUM_DAYS):
    current_day = START_DATE + timedelta(days=day_offset)
    weekday = current_day.weekday()  # 0=Monday ... 6=Sunday

    # Skip most weekend activity (schools are mostly closed)
    if weekday >= 5 and random.random() > 0.1:
        continue

    # Number of "normal" events today - a school day is busier
    num_events_today = random.randint(15, 30)

    for _ in range(num_events_today):
        role, username = random.choice(users)
        site_name, site_prefix = random.choice(list(sites.items()))
        source_ip = random_ip(site_prefix)
        timestamp = random_time_on_day(current_day)

        action = random.choice(["login", "file_access", "file_access", "logout"])
        bytes_transferred = random.randint(500, 50000) if action == "file_access" else 0

        events.append({
            "timestamp": timestamp,
            "user": f"{role}.{username}",
            "source_ip": source_ip,
            "site": site_name,
            "action": action,
            "destination": SERVER_IP,
            "bytes": bytes_transferred,
            "status": "success",
            "label": "normal"
        })

print(f"Generated {len(events)} normal events.")

# --- Inject attacks (the "interesting" 10%) ---

def inject_bruteforce(day):
    """Simulate someone rapidly guessing a password: many failed logins in a short window."""
    role, username = random.choice(users)
    site_name, site_prefix = random.choice(list(sites.items()))
    attacker_ip = random_ip(site_prefix)
    start_time = random_time_on_day(day, start_hour=9, end_hour=16)

    for i in range(random.randint(6, 12)):
        events.append({
            "timestamp": start_time + timedelta(seconds=i * 5),
            "user": f"{role}.{username}",
            "source_ip": attacker_ip,
            "site": site_name,
            "action": "login",
            "destination": SERVER_IP,
            "bytes": 0,
            "status": "failed",
            "label": "attack_bruteforce"
        })

def inject_odd_hour_access(day):
    """Simulate access at 2-4am, when no one should be active."""
    role, username = random.choice(users)
    site_name, site_prefix = random.choice(list(sites.items()))
    source_ip = random_ip(site_prefix)
    odd_hour = random.randint(2, 4)
    timestamp = day.replace(hour=odd_hour, minute=random.randint(0, 59))

    events.append({
        "timestamp": timestamp,
        "user": f"{role}.{username}",
        "source_ip": source_ip,
        "site": site_name,
        "action": "file_access",
        "destination": SERVER_IP,
        "bytes": random.randint(1000, 8000),
        "status": "success",
        "label": "attack_odd_hour"
    })

def inject_data_exfiltration(day):
    """Simulate someone pulling an unusually massive amount of data at once."""
    role, username = random.choice(users)
    site_name, site_prefix = random.choice(list(sites.items()))
    source_ip = random_ip(site_prefix)
    timestamp = random_time_on_day(day, start_hour=9, end_hour=16)

    events.append({
        "timestamp": timestamp,
        "user": f"{role}.{username}",
        "source_ip": source_ip,
        "site": site_name,
        "action": "file_access",
        "destination": SERVER_IP,
        "bytes": random.randint(500000, 2000000),  # huge compared to normal 500-50000
        "status": "success",
        "label": "attack_exfiltration"
    })

def inject_port_scan(day):
    """Simulate one device rapidly probing many different targets - scanning behavior."""
    site_name, site_prefix = random.choice(list(sites.items()))
    attacker_ip = random_ip(site_prefix)
    start_time = random_time_on_day(day, start_hour=1, end_hour=5)

    for i in range(random.randint(10, 20)):
        events.append({
            "timestamp": start_time + timedelta(seconds=i * 2),
            "user": "unknown",
            "source_ip": attacker_ip,
            "site": site_name,
            "action": "port_probe",
            "destination": SERVER_IP,
            "bytes": 0,
            "status": "failed",
            "label": "attack_portscan"
        })

# Inject a handful of each attack type across the 30-day period, on random days
attack_functions = [inject_bruteforce, inject_odd_hour_access, inject_data_exfiltration, inject_port_scan]

# Guarantee a minimum number of each attack type, so the AI has enough examples to learn from
incidents_per_type = 6  # 6 of each = 24 total incidents

for attack_func in attack_functions:
    for _ in range(incidents_per_type):
        attack_day = START_DATE + timedelta(days=random.randint(0, NUM_DAYS - 1))
        attack_func(attack_day)

print(f"Total events after injecting attacks: {len(events)}")

# --- Build the final dataset ---

df = pd.DataFrame(events)

# Sort chronologically - real logs are always time-ordered
df = df.sort_values("timestamp").reset_index(drop=True)

# Quick look at what we built
print("\n--- Sample of the data ---")
print(df.head(10))

print("\n--- Label breakdown ---")
print(df["label"].value_counts())

# Save to CSV
df.to_csv("network_events.csv", index=False)
print("\nSaved to network_events.csv")

import matplotlib.pyplot as plt

# Plot events per day, colored by whether it's normal or an attack
df["date"] = df["timestamp"].dt.date
df["is_attack"] = df["label"] != "normal"

daily_counts = df.groupby(["date", "is_attack"]).size().unstack(fill_value=0)

daily_counts.plot(kind="bar", stacked=True, figsize=(14, 5), color=["#4a90d9", "#d94a4a"])
plt.title("Daily Network Events: Normal vs Suspicious Activity")
plt.xlabel("Date")
plt.ylabel("Number of Events")
plt.legend(["Normal", "Suspicious"])
plt.tight_layout()
plt.savefig("daily_activity_overview.png")
print("\nSaved chart to daily_activity_overview.png")