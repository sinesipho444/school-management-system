<script>
  export let user;
</script>

<div class="dashboard-page">
  <h2>Dashboard</h2>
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

  .dashboard-page {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 20px 20px 20px 15px;
    align-items: flex-start;
    justify-content: center;
    color: var(--text-dark);
    background: var(--bg-card);
    font-family: system-ui, sans-serif;
    overflow-y: auto;
  }

    h2 {
    margin: 0;
    font-size: 1.6rem;
    font-weight: 600;
    color: #1f2937;
    font-family: system-ui, sans-serif;
  }



  .dashboard-page p {
    font-size: 16px;
  }
</style>
