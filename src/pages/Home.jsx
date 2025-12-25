import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import feather from "feather-icons";
import FloatingElements from "../components/FloatingElements";

const CARD_BG = "rgba(255, 255, 255, 0.95)";
const TEXT_PRIMARY = "#003921";
const ACCENT_GREEN = "#22c55e"; 
const STATUS_WARNING = "#ef4444";

export default function Home() {
  useEffect(() => {
    if (feather) feather.replace();
  }, []);

  const dashboardLinks = [
    { to: "/admin", icon: "clipboard", title: "Admin Dashboard", desc: "Manage schedules and master data" },
    { to: "/therapist", icon: "activity", title: "Therapist Dashboard", desc: "View and manage your therapy sessions" },
    { to: "/masters", icon: "database", title: "Master Data", desc: "Manage therapists, customers, and services" },
  ];

  const quickStats = [
    { label: "Total Therapists", value: 12, icon: "users" },
    { label: "Sessions Today", value: 8, icon: "calendar" },
    { label: "New Customers", value: 3, icon: "user-plus" },
  ];

  const recentHistory = [
    { title: "Aromatherapy Massage", client: "Sarah", therapist: "Mika", status: "ONGOING", statusColor: ACCENT_GREEN },
    { title: "Hot Stone Therapy", client: "John", therapist: "Ayumi", status: "SCHEDULED", statusColor: STATUS_WARNING },
    { title: "Deep Tissue Massage", client: "Lina", therapist: "Kenji", status: "COMPLETED", statusColor: ACCENT_GREEN },
  ];

  return (
    <div className="relative overflow-hidden">
      <FloatingElements />
      <main className="p-8 pt-9">
        <div className="max-w-7xl mx-auto">

          <h1 className="text-3xl font-bold text-[var(--bright-green)] mb-8 drop-shadow-lg">
            Welcome to IKIGAI Timer System
          </h1>

          {/* Dashboard Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {dashboardLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                style={{ backgroundColor: CARD_BG }}
                className="relative rounded-xl p-6 shadow-lg hover:shadow-2xl hover:scale-[1.01] border border-gray-200 transition transform overflow-hidden"
              >
                {/* Garis atas animasi */}
                <span className="absolute top-0 left-0 h-1 w-0 bg-[var(--accent-green)] hover:w-full transition-all duration-500"></span>

                <div className="flex items-center gap-3 mb-2 relative z-10">
                  <i data-feather={link.icon} className="w-6 h-6 text-[var(--accent-green)]"></i>
                  <h2 className="text-xl font-bold text-[var(--text-primary)]">{link.title}</h2>
                </div>
                <p className="text-sm font-light text-[var(--text-primary)]/70 relative z-10">{link.desc}</p>
              </Link>
            ))}
          </div>

          {/* Quick Stats */}
          <div className="shadow-lg rounded-xl p-6 mb-10 border border-[var(--accent-green)]/20" style={{ backgroundColor: CARD_BG }}>
            <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-6">Quick Stats</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {quickStats.map(stat => (
                <div key={stat.label} className="bg-white/90 p-4 rounded-lg flex items-center gap-4 border border-[var(--accent-green)]/30">
                  <i data-feather={stat.icon} className="w-8 h-8 text-[var(--accent-green)]"></i>
                  <div>
                    <p className="text-sm font-light text-[var(--text-primary)]/70">{stat.label}</p>
                    <p className="text-3xl font-extrabold text-[var(--accent-green)] mt-0.5">{stat.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Treatment History */}
          <div className="shadow-lg rounded-xl p-6 border border-transparent" style={{ backgroundColor: CARD_BG }}>
            <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-4">Recent Treatment History</h2>
            <div className="space-y-3">
              {recentHistory.map((item, idx) => (
                <div key={idx} className={`bg-white/90 px-5 py-4 rounded-lg flex justify-between items-center transition hover:shadow-lg border border-[${item.statusColor}]/30`}>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{item.title}</p>
                    <p className="text-sm font-light text-[var(--text-primary)]/70 mt-0.5">
                      Client: {item.client} | Therapist: {item.therapist}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs bg-[${item.statusColor}] bg-green-600/30 text-black-300`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}