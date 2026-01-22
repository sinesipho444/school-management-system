<script>
  import { createEventDispatcher } from "svelte";
  import Sidebar from "./Sidebar.svelte";
  import Dashboard from "../pages/Dashboard.svelte";

  export let user;

  const dispatch = createEventDispatcher();

  function logout() {
    dispatch("logout");
  }
</script>

<div class="layout">
  <Sidebar />

  <main class="content">
    <!-- Top Navbar -->
    <div class="navbar">
      <div class="nav-spacer"></div>
      <button class="logout" on:click={logout}>Logout</button>
    </div>

    <!-- Page Content -->
    <div class="page">
      <Dashboard {user} />
    </div>
  </main>
</div>

<style>
  :root {
    --white: #fff;
    --bg-white: #e5e7eb;
    --orange: #f3590f;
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
  .layout {
    display: flex;
    height: 100vh;
  }

  .content {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  /* NAVBAR (layout only) */
  .navbar {
    height: 56px;
    padding: 0 20px;
    display: flex;
    background: var(--white);
    align-items: center;
    justify-content: flex-end;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }

  .logout {
    border: none !important;
    padding: 12px 20px !important;
    border-radius: none !important;
    cursor: pointer !important;
    font-weight: 700 !important;
    border-bottom: 2px solid var(--white) !important;
    background-color: var(--white);
    color: var(--orange) !important;

    /* Smooth transition for both background and border */
    transition:
      background-color 0.2s ease,
      border-bottom 0.2s ease;
  }

  .logout:hover {
    color: var(--text-dark) !important;
  }

  /* PAGE CONTENT */
  .page {
    background: var(--bg-white);
    flex: 1;
    padding: 20px;
    overflow-y: auto;
  }
</style>
