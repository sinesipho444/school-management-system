<script>
  import { createEventDispatcher } from "svelte";
  import Sidebar from "./Sidebar.svelte";

  export let user; // Logged-in user info
  export let activePage; // Current active page
  export let goTo; // Function to switch pages
  const dispatch = createEventDispatcher();

  // Trigger logout in App.svelte
  function logout() {
    dispatch("logout");
  }

  // Called when Sidebar emits itemClick
  function changePage(event) {
    goTo(event.detail); // Tell App.svelte to switch page
  }
</script>

<div class="layout">
  <!-- Sidebar -->
  <Sidebar {activePage} open on:itemClick={changePage} />

  <main class="content">
    <!-- Navbar -->
    <div class="navbar">
      <div class="nav-spacer"></div>
      <button class="logout" on:click={logout}>Logout</button>
    </div>

    <!-- Page content is handled by App.svelte via slot -->
    <div class="page">
      <slot />
    </div>
  </main>
</div>

<style>
  .layout {
    display: flex;
    height: 100vh;
  }
  .content {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
  .navbar {
    height: 56px;
    padding: 0 20px;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    background: #fff;
    border-bottom: 1px solid #f3590f;
  }
  .logout {
    border: none;
    padding: 12px 20px;
    cursor: pointer;
    font-weight: 700;
    background-color: #fff;
    color: #020617;
    border-radius: 6px;
    transition: all 0.2s ease;
  }
  .logout:hover {
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
  }
  .page {
    flex: 1;
    padding: 60px 20px 20px 20px;
    overflow-y: auto;
    background: #e5e7eb;
  }
</style>
