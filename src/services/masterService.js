const LS_KEY = "masterData_perday_v1";

export function loadMasters() {
  const today = new Date().toISOString().split("T")[0];
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) {
      return {
        date: today,
        therapists: [],
        customers: [],
        treatments: [],
      };
    }
    const parsed = JSON.parse(raw);
    if (parsed.date !== today) {
      // different date => reset
      return {
        date: today,
        therapists: [],
        customers: [],
        treatments: [],
      };
    }
    // ensure arrays exist
    return {
      date: parsed.date || today,
      therapists: parsed.therapists || [],
      customers: parsed.customers || [],
      treatments: parsed.treatments || [],
    };
  } catch (err) {
    console.warn("loadMasters error:", err);
    return {
      date: today,
      therapists: [],
      customers: [],
      treatments: [],
    };
  }
}

export function saveMasters({ therapists, customers, treatments }) {
  const today = new Date().toISOString().split("T")[0];
  const payload = { date: today, therapists: therapists || [], customers: customers || [], treatments: treatments || [] };
  localStorage.setItem(LS_KEY, JSON.stringify(payload));
}
