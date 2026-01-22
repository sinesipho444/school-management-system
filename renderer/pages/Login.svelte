<script>
  import { createEventDispatcher } from "svelte";

  const dispatch = createEventDispatcher();

  let username = "";
  let password = "";
  let error = "";

  async function login() {
    error = "";

    if (!username || !password) {
      error = "Enter username and password";
      return;
    }

    try {
      const result = await window.api.login({ username, password });

      if (result.success) {
        dispatch("login-success", result.user);
      } else {
        error = result.message;
      }
    } catch (e) {
      console.error(e);
      error = "Login failed";
    }
  }
</script>

<div class="login-page">
  <div class="card">
    <div class="logo">
      <img src="./assets/top_logo.png" alt="Mbowa Admin" />
    </div>

    <input bind:value={username} placeholder="Username" />
    <input type="password" bind:value={password} placeholder="Password" />

    <button on:click={login}>Login</button>

    {#if error}
      <div class="error">{error}</div>
    {/if}
  </div>
</div>

<style>
  /* =========================
     COLOR ROOT
     ========================= */
  :root {
    --bg-page: #06669c;
    --bg-card: #e5e7eb;
    --primary: #f3590f;
    --primary-hover: #431d7c;
    --accent: #1e40af;
    --text-dark: #020617;
    --text-light: #e5e7eb;
    --input-bg: #1f2933;
    --error: #ef4444;
    --border-soft: rgba(255, 255, 255, 0.15);
  }

  /* =========================
     LAYOUT
     ========================= */
  .login-page {
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;

    /* Background image */
    background-image: url("./assets/reception.jpg");
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;

    font-family: system-ui, sans-serif;
    color: var(--text-light);
    overflow: hidden;
  }

  .login-page::before {
    content: "";
    position: absolute;
    inset: 0;

    background: rgba(255, 255, 255, 0.55);

    backdrop-filter: blur(2px);

    z-index: 0;
  }

  .card {
    position: relative;
    z-index: 1;

    background: var(--bg-card);
    padding: 40px 30px;
    border-radius: 20px;
    width: 350px;
    box-shadow: 0 15px 30px rgba(0, 0, 0, 0.5);
    text-align: center;
  }

  /*LOGO*/
  .logo {
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--border-soft);
  }

  .logo img {
    max-width: 180px;
    width: 100%;
    height: auto;
    display: block;
    margin: 0 auto;
  }

  /*FORM*/
  input {
    width: 92%;
    padding: 14px;
    margin-bottom: 16px;
    border-radius: 12px;

    border: none; /* remove harsh border */
    font-size: 16px;

    background: var(--text-light);
    color: var(--input-bg);

    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.15); /* subtle structure */
    transition:
      box-shadow 0.25s ease,
      transform 0.15s ease;
  }

  input:focus {
    outline: none;

    box-shadow:
      0 0 0 2px rgba(243, 89, 15, 0.45),
      /* glow using #f3590f */ 0 6px 20px rgba(0, 0, 0, 0.25);

    transform: translateY(-1px);
  }

  input::placeholder {
    color: #9ca3af;
  }

  button {
    width: 100%;
    padding: 14px;
    border-radius: 12px;
    border: none;
    background: var(--primary);
    color: white;
    font-weight: 600;
    font-size: 16px;
    cursor: pointer;
    transition:
      background 0.3s,
      transform 0.1s;
  }

  button:hover {
    background: var(--primary-hover);
  }

  button:active {
    transform: scale(0.98);
  }

  .error {
    color: var(--error);
    margin-top: 12px;
    font-size: 14px;
  }
</style>
