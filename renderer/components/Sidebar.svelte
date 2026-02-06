<script>
  import { createEventDispatcher } from "svelte";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";
  import {
    faHouse,
    faUserGraduate,
    faUsers,
    faGear,
    faBook,
    faMoneyBill,
  } from "@fortawesome/free-solid-svg-icons";

  export let open = false;

  // Local active page
  let activePage = "Dashboard";

  const dispatch = createEventDispatcher();

  const menuItems = [
    { name: "Dashboard", icon: faHouse },
    { name: "Students", icon: faUserGraduate },
    { name: "Courses", icon: faBook },
    { name: "Fees", icon: faMoneyBill },
    // { name: "Users", icon: faUsers },
    // { name: "Settings", icon: faGear },
  ];

  function selectPage(itemName) {
    activePage = itemName; 
    dispatch("itemClick", itemName); 
  }
</script>

<aside class="sidebar" class:open>
  <div class="logo-wrapper">
    <img src="./assets/top_logo.png" alt="Mbowa Admin" class="logo" />
  </div>

  <nav class="sidebar-nav">
    <ul>
      {#each menuItems as item}
        <li>
          <button
            type="button"
            class:active={item.name === activePage}
            on:click={() => selectPage(item.name)}
          >
            <FontAwesomeIcon icon={item.icon} class="icon" />
            <span class="label">{item.name}</span>
          </button>
        </li>
      {/each}
    </ul>
  </nav>
</aside>

<style>
  .sidebar {
    --sidebar-bg: #0f172a;
    --sidebar-text: #e2e8f0;
    --sidebar-hover: #1e293b;
    --sidebar-active: #f97316;
    --sidebar-active-text: white;
    --sidebar-border: #334155;

    width: 0;
    min-width: 0;
    height: 100vh;
    background: var(--sidebar-bg);
    color: var(--sidebar-text);
    overflow: hidden;
    transition: width 0.28s ease;
    display: flex;
    flex-direction: column;
    border-right: 1px solid var(--sidebar-border);
    box-shadow: 2px 0 15px rgba(0, 0, 0, 0.25);
  }

  .sidebar.open {
    width: 100px !important;
    min-width: 197px;
  }

  .logo-wrapper {
    padding: 24px 20px;
    border-bottom: 1px solid var(--sidebar-border);
    text-align: center;
  }

  .logo {
    max-width: 160px;
    height: auto;
    filter: brightness(1.1) contrast(1.05);
  }

  .sidebar-nav {
    flex: 1;
    padding: 12px 0;
    overflow-y: auto;
  }

  ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  li {
    margin: 4px 12px;
  }

  button {
    width: 100%;
    padding: 12px 16px;
    margin: 0;
    border: none;
    border-radius: 10px;
    background: transparent;
    color: var(--sidebar-text);
    font-size: 0.98rem;
    font-weight: 500;
    text-align: left;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 14px;
    transition: all 0.18s ease;
  }

  button:hover {
    background: var(--sidebar-hover);
    color: white;
    transform: translateX(4px);
  }

  button.active {
    background: var(--sidebar-active);
    color: var(--sidebar-active-text);
    font-weight: 600;
    box-shadow: 0 2px 8px rgba(249, 115, 22, 0.25);
  }

  :global(.icon) {
    font-size: 1.3rem;
    width: 24px;
    text-align: center;
    flex-shrink: 0;
  }

  .label {
    flex: 1; 
  }
</style>