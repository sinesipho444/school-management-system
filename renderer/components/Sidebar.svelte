<script>
  export let open = false;
  export let active = "Dashboard"; // active page

  const items = ["Dashboard", "Users", "Settings"];
</script>

<div class="sidebar" class:open>
  <img src="./assets/top_logo.png" alt="Mbowa Admin" />

  <ul>
    {#each items as item}
      <li class:item-active={item === active}>{item}</li>
    {/each}
  </ul>
</div>

<style>
  .sidebar {
    width: 160px;
    background: var(--text-dark);
    color: var(--white);
    padding: 20px 20px 20px 0px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    transition: width 0.3s;
  }

  .sidebar img {
    max-width: 140px;
    width: 100%;
    height: auto;
    margin-bottom: 20px;
  }

  .sidebar ul {
    list-style: none;
    padding: 0;
    flex: 1;
  }

  .sidebar li {
    width: 100%;
    margin: 0;
    padding: 8px 12px;
    cursor: pointer;
    border-radius: 0px;
    transition:
      background 0.2s,
      color 0.2s;
  }

  .sidebar li:hover {
    background: var(--orange);
    color: var(--white);
  }

  .sidebar li.item-active {
    background: var(--orange);
    color: var(--white);
    font-weight: 700;
  }
</style>
