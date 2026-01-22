(async () => {
  const user = await window.api.getSession();

  if (!user) {
    location.href = "login.html";
    return;
  }

  document.getElementById("welcome").textContent =
    "Welcome " + user.username;

  document.getElementById("role").textContent =
    "Role: " + user.role;

  document.getElementById("logout").addEventListener("click", async () => {
    await window.api.logout();
  });
})();
