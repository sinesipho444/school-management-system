<script>
  import { onMount } from "svelte";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";
  import {
    faEye,
    faCheck,
    faArrowLeft,
    faChevronLeft,
    faChevronRight,
  } from "@fortawesome/free-solid-svg-icons";

  export let goTo;

  let students = [];
  let message = "";
  let searchQuery = "";

  // Pagination state
  let currentPage = 1;
  let itemsPerPage = 10;

  async function loadStudents() {
    try {
      students = await window.api.getDeactivatedStudents();
    } catch (err) {
      console.error("Failed to load deactivated students:", err);
    }
  }

  async function handleActivate(student) {
    await window.api.activateStudent(student.id);
    message = "Student has been activated ";
    students = students.filter((s) => s.id !== student.id);
    setTimeout(() => (message = ""), 3000);

    // Reset to page 1 if current page is now empty
    if (paginatedStudents.length === 0 && currentPage > 1) {
      currentPage = 1;
    }
  }

  function handleView(student) {
    goTo("StudentDetail", { studentId: student.id });
  }

  onMount(loadStudents);

  // Filtered students
  $: filteredStudents = students.filter((student) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      (student.student_number || "").toLowerCase().includes(query) ||
      (student.name || "").toLowerCase().includes(query) ||
      (student.surname || "").toLowerCase().includes(query) ||
      (student.email || "").toLowerCase().includes(query)
    );
  });

  // Pagination calculations
  $: totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  $: startIndex = (currentPage - 1) * itemsPerPage;
  $: endIndex = startIndex + itemsPerPage;
  $: paginatedStudents = filteredStudents.slice(startIndex, endIndex);
  $: showingStart = filteredStudents.length === 0 ? 0 : startIndex + 1;
  $: showingEnd = Math.min(endIndex, filteredStudents.length);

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

<div class="student-page">
  <div class="top-bar">
    <button class="btn secondary" on:click={() => goTo("Students")}>
      <FontAwesomeIcon icon={faArrowLeft} />
      Back
    </button>
  </div>

  <div class="page-header">
    <h2>Deactivated Students</h2>
  </div>

  {#if message}
    <div class="success-message">{message}</div>
  {/if}

  {#if students.length > 0}
    <div class="search-wrapper">
      <input
        type="text"
        class="search-input"
        placeholder="Search by student number, name, surname, or email..."
        bind:value={searchQuery}
      />
    </div>

    <div class="table-wrapper">
      <table class="student-table">
        <thead>
          <tr>
            <th>Student Number</th>
            <th>First Name</th>
            <th>Surname</th>
            <th>Email</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {#each paginatedStudents as student}
            <tr>
              <td>{student.student_number}</td>
              <td>{student.name}</td>
              <td>{student.surname}</td>
              <td>{student.email || "—"}</td>
              <td class="actions-cell">
                <button
                  class="action-btn activate"
                  on:click={() => handleActivate(student)}
                  title="Activate"
                >
                  <FontAwesomeIcon icon={faCheck} />
                </button>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <!-- Pagination Controls - Only show if more than 10 items -->
    {#if filteredStudents.length > 10}
      <div class="pagination-container">
        <div class="pagination-info">
          Showing {showingStart} to {showingEnd} of {filteredStudents.length} students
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
  {:else}
    <div class="empty-state">
      <p>No deactivated students.</p>
    </div>
  {/if}
</div>

<style>
  .success-message {
    background: #dcfce7;
    color: #166534;
    padding: 12px 16px;
    border-radius: 8px;
    margin-bottom: 16px;
    font-weight: 400;
    font-family: system-ui, sans-serif;
  }

  .action-btn.activate {
    color: #16a34a;
  }

  .action-btn.activate:hover {
    background: #dcfce7;
  }

  .top-bar {
    margin-bottom: 1rem;
  }

  .student-page {
    padding: 0 4px 24px;
    width: 100%;
  }

  .page-header {
    background: transparent;
    padding: 1rem 1.25rem;
    border: none;
    margin-bottom: 1.25rem;
  }

  .page-header h2 {
    margin: 0;
    font-size: 1.4rem;
    font-weight: 600;
    color: #111827;
    font-family: system-ui, sans-serif;
  }

  h2 {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 600;
    color: #1f2937;
  }

  .btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 18px;
    background: #374151;
    color: white;
    border: none;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
  }

  .btn.secondary {
    background: transparent;
    color: #111827;
    font-weight: 600;
  }

  .btn.secondary:hover {
    background: #ffffff;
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

  .table-wrapper {
    width: 100%;
    overflow-x: auto;
    background: white;
    border-radius: 10px;
  }

  .student-table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    font-size: 0.95rem;
    color: #374151;
  }

  .student-table th,
  .student-table td {
    padding: 14px 16px;
    text-align: left;
    font-family: system-ui, sans-serif;
  }

  .student-table thead th {
    font-weight: 600;
    font-size: 0.8rem;
    border-bottom: 2px solid #e5e7eb;
    font-family: system-ui, sans-serif;
  }

  .student-table td {
    border-bottom: 1px solid #f3f4f6;
    font-family: system-ui, sans-serif;
  }

  .actions-cell {
    white-space: nowrap;
  }

  .action-btn {
    background: none;
    border: none;
    font-size: 1.1rem;
    cursor: pointer;
    padding: 6px 8px;
    border-radius: 6px;
    color: #4b5563;
  }

  .action-btn:hover {
    background: #f3f4f6;
    color: #1f2937;
  }

  .empty-state {
    padding: 60px 20px;
    text-align: center;
    color: #6b7280;
    font-size: 1.1rem;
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
    margin-top: 1rem;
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