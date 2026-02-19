<script>
  import { onMount } from "svelte";
  import {
    faArrowLeft,
    faCheck,
    faChevronLeft,
    faChevronRight,
  } from "@fortawesome/free-solid-svg-icons";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";

  export let goTo;

  let deactivatedCourses = [];
  let loading = true;
  let activatingId = null;
  let searchQuery = "";

  // Pagination state
  let currentPage = 1;
  let itemsPerPage = 10;

  async function fetchDeactivated() {
    loading = true;
    deactivatedCourses = await window.api.getDeactivatedCourses();
    loading = false;
  }

  async function activate(courseId) {
    activatingId = courseId;
    await window.api.activateCourse(courseId);
    await fetchDeactivated();
    activatingId = null;

    // Reset to page 1 if current page is now empty
    if (paginatedCourses.length === 0 && currentPage > 1) {
      currentPage = 1;
    }
  }

  onMount(fetchDeactivated);

  // Filtered courses
  $: filteredCourses = deactivatedCourses.filter((course) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      (course.course_name || "").toLowerCase().includes(query) ||
      (course.duration || "").toLowerCase().includes(query)
    );
  });

  // Pagination calculations
  $: totalPages = Math.ceil(filteredCourses.length / itemsPerPage);
  $: startIndex = (currentPage - 1) * itemsPerPage;
  $: endIndex = startIndex + itemsPerPage;
  $: paginatedCourses = filteredCourses.slice(startIndex, endIndex);
  $: showingStart = filteredCourses.length === 0 ? 0 : startIndex + 1;
  $: showingEnd = Math.min(endIndex, filteredCourses.length);

  // Reset to page 1 when search changes
  $: if (searchQuery) {
    currentPage = 1;
  }

  function goToPage(page) {
    if (page >= 1 && page <= totalPages) {
      currentPage = page;
    }
  }

  function previousPage() {
    if (currentPage > 1) currentPage--;
  }

  function nextPage() {
    if (currentPage < totalPages) currentPage++;
  }
</script>

<div class="page-wrapper">
  <div class="top-bar">
    <button class="back-btn" on:click={() => goTo("Courses")}>
      <FontAwesomeIcon icon={faArrowLeft} />
      Back
    </button>
  </div>

  <div class="page-header">
    <h2>Deactivated Courses</h2>
  </div>

  {#if loading}
    <div class="state-text">Loading…</div>
  {:else if deactivatedCourses.length === 0}
    <div class="state-text">No deactivated courses found.</div>
  {:else}
    <div class="search-wrapper">
      <input
        type="text"
        class="search-input"
        placeholder="Search by programme name or duration..."
        bind:value={searchQuery}
      />
    </div>

    <div class="card">
      <table>
        <thead>
          <tr>
            <th>Programme Name</th>
            <th>Duration</th>
            <th>Monthly Fee</th>
            <th class="align-right">Action</th>
          </tr>
        </thead>
        <tbody>
          {#each paginatedCourses as course}
            <tr>
              <td>{course.course_name}</td>
              <td>{course.duration}</td>
              <td>R {Number(course.monthly_fee).toFixed(2)}</td>
              <td class="align-right">
                <button
                  class="action-btn activate"
                  disabled={activatingId === course.id}
                  on:click={() => activate(course.id)}
                >
                  <FontAwesomeIcon icon={faCheck} />
                  {activatingId === course.id ? "Activating…" : "Activate"}
                </button>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <!-- Pagination Controls - Only show if more than 10 items -->
    {#if filteredCourses.length > 10}
      <div class="pagination-container">
        <div class="pagination-info">
          Showing {showingStart} to {showingEnd} of {filteredCourses.length} courses
        </div>

        <div class="pagination-controls">
          <button
            class="page-btn"
            on:click={previousPage}
            disabled={currentPage === 1}
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>

          {#each Array(totalPages) as _, i}
            {#if totalPages <= 7 || i === 0 || i === totalPages - 1 || (i >= currentPage - 2 && i <= currentPage + 1)}
              <button
                class="page-btn"
                class:active={currentPage === i + 1}
                on:click={() => goToPage(i + 1)}
              >
                {i + 1}
              </button>
            {:else if i === currentPage - 3 || i === currentPage + 2}
              <span class="page-dots">...</span>
            {/if}
          {/each}

          <button
            class="page-btn"
            on:click={nextPage}
            disabled={currentPage === totalPages}
          >
            <FontAwesomeIcon icon={faChevronRight} />
          </button>
        </div>

        <div class="per-page-selector">
          <label for="itemsPerPage">Per page:</label>
          <select
            id="itemsPerPage"
            bind:value={itemsPerPage}
            on:change={() => (currentPage = 1)}
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>
      </div>
    {/if}
  {/if}
</div>

<style>
  :root {
    --bg-card: #ffffff;
    --primary: #f97316;
    --primary-dark: #c2410c;
    --accent: #3b82f6;
    --text: #0f172a;
    --muted: #64748b;
    --border: #e2e8f0;
  }

  .page-wrapper {
    padding-top: 0;
    max-width: 1400px;
    margin: 0 auto;
    font-family: system-ui, sans-serif;
  }

  .top-bar {
    padding: 0;
    margin: 0rem;
  }

  .page-header {
    background: transparent;
    padding: 0;
    border: none;
    margin-bottom: 2rem;
  }

  .page-header h2 {
    margin: 0;
    font-size: 1.4rem;
    font-weight: 600;
    color: #111827;
    font-family: system-ui, sans-serif;
  }

  .back-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    background: transparent;
    border: none;
    color: #111827;
    font-size: 0.95rem;
    font-family: sans-serif;
    font-weight: 600;
    padding: 0.5rem 1.25rem;
    border-radius: 8px;
    cursor: pointer;
    margin-bottom: 1rem;
    transition:
      background 0.2s,
      box-shadow 0.2s;
  }

  .back-btn:hover {
    background: #ffffff;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  }

  .search-wrapper {
    margin-bottom: 1.5rem;
  }

  .search-input {
    width: 60%;
    padding: 0.75rem 1rem;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    font-size: 0.95rem;
    font-family: system-ui, sans-serif;
    transition: border-color 0.2s;
  }

  .search-input:focus {
    outline: none;
    border-color: #ea580c;
    box-shadow: 0 0 0 3px rgba(234, 88, 12, 0.1);
  }

  .state-text {
    background: #ffffff;
    border: 1px dashed #d1d5db;
    padding: 3rem 1rem;
    text-align: center;
    color: #6b7280;
    border-radius: 8px;
  }

  .card {
    background: #ffffff;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    overflow-x: auto;
    margin-bottom: 1.5rem;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.9rem;
  }

  thead th {
    background: #f9fafb;
    font-weight: 500;
    color: #374151;
    padding: 0.85rem 1rem;
    border-bottom: 1px solid #e5e7eb;
  }

  tbody td {
    padding: 0.85rem 1rem;
    border-bottom: 1px solid #f3f4f6;
    color: #374151;
  }

  tbody tr:last-child td {
    border-bottom: none;
  }

  .align-right {
    text-align: right;
    white-space: nowrap;
  }

  .action-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.4rem 0.75rem;
    font-size: 0.85rem;
    border-radius: 5px;
    border: none;
    cursor: pointer;
    background: #ecfdf5;
    color: #047857;
  }

  .action-btn:hover {
    background: #d1fae5;
  }

  .action-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  /* Pagination Styles */
  .pagination-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem;
    background: transparent;
    border: none;
    flex-wrap: wrap;
    gap: 1rem;
  }

  .pagination-info {
    color: #6b7280;
    font-size: 0.9rem;
  }

  .pagination-controls {
    display: flex;
    gap: 0.5rem;
    align-items: center;
  }

  .page-btn {
    padding: 0.5rem 0.75rem;
    border: 1px solid #d1d5db;
    background: white;
    color: #374151;
    border-radius: 6px;
    cursor: pointer;
    font-size: 0.9rem;
    min-width: 36px;
    transition: all 0.2s;
  }

  .page-btn:hover:not(:disabled) {
    background: #f3f4f6;
    border-color: #9ca3af;
  }

  .page-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .page-btn.active {
    background: #ea580c;
    color: white;
    border-color: #ea580c;
  }

  .page-dots {
    padding: 0 0.25rem;
    color: #9ca3af;
  }

  .per-page-selector {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .per-page-selector label {
    font-size: 0.9rem;
    color: #6b7280;
  }

  .per-page-selector select {
    padding: 0.5rem;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    font-size: 0.9rem;
    cursor: pointer;
    background: white;
  }

  .per-page-selector select:focus {
    outline: none;
    border-color: #ea580c;
  }

  @media (max-width: 768px) {
    .pagination-container {
      flex-direction: column;
      align-items: stretch;
    }

    .pagination-controls {
      justify-content: center;
    }

    .pagination-info,
    .per-page-selector {
      text-align: center;
      justify-content: center;
    }
  }
</style>
