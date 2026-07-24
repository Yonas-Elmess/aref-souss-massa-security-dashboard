"use client";

import { useEvents } from "@/lib/useEvents";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { StatCards } from "@/components/StatCards";
import { PrintHeader } from "@/components/PrintHeader";
import { ChartsSection } from "@/components/ChartsSection";
import { RegionalMap } from "@/components/RegionalMap";
import { EventTable } from "@/components/EventTable";
import { LoadingScreen, ErrorScreen } from "@/components/StateScreens";

export default function Home() {
  const state = useEvents();

  if (state.status === "loading") {
    return (
      <main className="app-bg min-h-screen">
        <LoadingScreen />
      </main>
    );
  }

  if (state.status === "error") {
    return (
      <main className="app-bg min-h-screen">
        <ErrorScreen message={state.message} />
      </main>
    );
  }

  const { stats } = state;

  return (
    <div className="app-bg flex min-h-screen">
      <Sidebar />
      <main id="top" className="min-w-0 flex-1 pb-16">
        <Header stats={stats} />
        <div className="space-y-6 px-6 pt-6 lg:px-8">
          <PrintHeader stats={stats} />
          <StatCards stats={stats} />
          <section id="charts">
            <ChartsSection stats={stats} />
          </section>
          <section id="map">
            <RegionalMap events={state.events} />
          </section>
          <section id="table">
            <EventTable events={state.events} />
          </section>
        </div>
      </main>
    </div>
  );
}
