<script>
  import { onMount } from "svelte";
  import Login from "./pages/Login.svelte";
  import Layout from "./components/Layout.svelte";

  let loggedIn = false;
  let user = null;

  onMount(async () => {
    const session = await window.api.getSession();
    if (session) {
      loggedIn = true;
      user = session;
    }
  });

  function handleLogin(event) {
    loggedIn = true;
    user = event.detail;
  }

  async function handleLogout() {
    loggedIn = false;
    user = null;
    await window.api.logout();
  }
</script>

{#if !loggedIn}
  <Login on:login-success={handleLogin} />
{:else}
  <Layout {user} on:logout={handleLogout} />
{/if}

<style>
  :global(body) {
    margin: 0;
    font-family: system-ui, sans-serif;
    background: #020617;
  }
</style>
