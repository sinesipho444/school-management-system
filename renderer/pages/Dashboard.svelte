<script>
  export let user;
</script>

<div class="dashboard-page">
  <h1>Dashboard</h1>
  <p>Welcome, {user.username}</p>
</div>

<style>
  /* .dashboard-page {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: start;
    justify-content: center;
    color: var(--text-dark);
    background: var(--bg-card);
    font-family: system-ui, sans-serif;
  } */

  .dashboard-page h1 {
    margin-bottom: 16px;
  }

  .dashboard-page p {
    font-size: 16px;
  }

  .page.svelte-1wbfz3q {
    flex: 1;
    padding: 60px 20px 20px 20px;
    overflow-y: auto;
    background: #e5e7eb;
}

  .dashboard-page {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding-left: 15px;
    align-items: start;
    justify-content: center;
    color: var(--text-dark);
    background: var(--bg-card);
    font-family: system-ui, sans-serif;
  }
</style>
