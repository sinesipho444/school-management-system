document.getElementById("loginBtn").addEventListener("click", async () => {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const error = document.getElementById("error");

  const result = await window.api.login({ username, password });

  if (!result.success) {
    error.textContent = result.message;
  }
});
