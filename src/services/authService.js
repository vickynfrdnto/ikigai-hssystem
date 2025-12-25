export const login = async (email, password) => {
  const response = await fetch("http://localhost:5000/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Login failed");
  }

  // Simpan data user ke localStorage (termasuk role dari MySQL)
  localStorage.setItem("user", JSON.stringify(data.user));
  return data.user;
};

export const isAuthenticated = () => {
  return localStorage.getItem("user") !== null;
};

// --- TAMBAHKAN FUNGSI INI UNTUK FIX ERROR ---
export const getCurrentUser = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};

export const logout = () => {
  localStorage.removeItem("user");
  window.location.href = "/login";
};