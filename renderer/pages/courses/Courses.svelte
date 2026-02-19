<script>
  import { onMount } from "svelte";
  import {
    faPlus,
    faTrash,
    faEye,
    faEdit,
    faChevronLeft,
    faChevronRight,
  } from "@fortawesome/free-solid-svg-icons";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";

  export let goTo;

  let courses = [];
  let loading = true;
  let message = "";
  let searchQuery = "";

  // Pagination state
  let currentPage = 1;
  let itemsPerPage = 10;

  const formatDateOnly = (dateStr) => {
    if (!dateStr || dateStr === "—" || dateStr === "") return "—";

    try {
      const date = new Date(dateStr);
      const months = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ];

      const day = date.getDate();
      const month = months[date.getMonth()];
      const year = date.getFullYear();

      return `${day} ${month} ${year}`;
    } catch (e) {
      return dateStr;
    }
  };

  async function fetchCourses() {
    loading = true;
    courses = await window.api.getCourses();
    loading = false;
  }

  async function deactivate(id) {
    if (!confirm("Are you sure you want to deactivate this course?")) return;

    try {
      await window.api.deactivateCourse(id);
      message = "Course deactivated successfully";
      setTimeout(() => (message = ""), 3000);
      await fetchCourses();

      // Reset to page 1 if current page is now empty
      if (paginatedCourses.length === 0 && currentPage > 1) {
        currentPage = 1;
      }
    } catch (err) {
      console.error("Failed to deactivate course:", err);
    }
  }

  function handleView(course) {
    goTo("CourseDetail", { id: course.id });
  }

  function handleEdit(course) {
    goTo("EditCourse", { id: course.id });
  }

  onMount(fetchCourses);

  // Filtered courses
  $: filteredCourses = courses
    .filter((course) => {
      if (!searchQuery.trim()) return true;
      const query = searchQuery.toLowerCase();
      return (
        (course.course_name || "").toLowerCase().includes(query) ||
        (course.duration || "").toLowerCase().includes(query)
      );
    })
    .sort((a, b) => {
      const nameA = (a.course_name || "").toLowerCase();
      const nameB = (b.course_name || "").toLowerCase();
      return nameA.localeCompare(nameB);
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

<div class="header-container">
  <h2>Courses</h2>
</div>
<div class="course-page">
  <div class="actions-wrapper">
    <div class="actions">
      <button class="btn primary" on:click={() => goTo("AddCourse")}>
        <FontAwesomeIcon icon={faPlus} /> Add Course
      </button>
      <button class="btn secondary" on:click={() => goTo("DeactivatedCourses")}>
        <FontAwesomeIcon icon={faEye} /> View Deactivated
      </button>
    </div>
  </div>

  {#if message}
    <div class="message success">{message}</div>
  {/if}

  {#if !loading && courses.length > 0}
    <div class="search-wrapper">
      <input
        type="text"
        class="search-input"
        placeholder="Search by programme name or duration..."
        bind:value={searchQuery}
      />
    </div>
  {/if}

  {#if loading}
    <p class="loading">Loading courses…</p>
  {:else if courses.length === 0}
    <p class="empty">No courses available.</p>
  {:else}
    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>Programme Name</th>
            <th>Duration</th>
            <th>Monthly Fee</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {#each paginatedCourses as course}
            <tr>
              <td>{course.course_name}</td>
              <td>{course.duration}</td>
              <td>R {Number(course.monthly_fee).toFixed(2)}</td>
              <td class="actions">
                <button
                  class="action view"
                  title="View"
                  on:click={() => handleView(course)}
                >
                  <FontAwesomeIcon icon={faEdit} /> View
                </button>
                <button
                  class="action edit"
                  title="Edit"
                  on:click={() => handleEdit(course)}
                >
                  <FontAwesomeIcon icon={faEdit} /> Edit
                </button>
                <button
                  class="action delete"
                  title="Remove"
                  on:click={() => deactivate(course.id)}
                >
                  <FontAwesomeIcon icon={faTrash} /> Remove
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
  .course-page {
    padding: 1.5rem 1rem;
    max-width: 1400px;
    margin: 0 auto;
    font-family: system-ui, sans-serif;
  }

  .header-container {
    width: 100%;
    background: transparent;
    padding: 0;
    margin-top: 0 !important;
    margin-left: 15px !important;
    margin-bottom: 0.75rem;
    border-radius: 0px;
  }

  h2 {
    margin: 0;
    font-size: 1.6rem;
    font-weight: 600;
    color: #1f2937;
    font-family: system-ui, sans-serif;
  }

  .actions-wrapper {
    margin-bottom: 1.5rem;
    text-align: right;
  }

  .actions {
    display: inline-flex;
    gap: 0.75rem;
    flex-wrap: wrap;
    justify-content: flex-end;
  }

  .btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.6rem 1.2rem;
    border: none;
    border-radius: 6px;
    font-weight: 500;
    font-size: 0.95rem;
    cursor: pointer;
    transition: background 0.2s ease;
  }

  .btn.primary {
    background: #ea580c;
    color: white;
  }
  .btn.primary:hover {
    background: #c2410c;
  }

  .btn.secondary {
    background: #6b7280;
    color: white;
  }
  .btn.secondary:hover {
    background: #4b5563;
  }

  .message.success {
    background: #ecfdf5;
    color: #065f46;
    padding: 0.8rem 1.2rem;
    border-radius: 6px;
    margin-bottom: 1.25rem;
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

  .loading,
  .empty {
    text-align: center;
    padding: 4rem 1rem;
    color: #6b7280;
    font-size: 1.1rem;
  }

  .table-container {
    overflow-x: auto;
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    margin-bottom: 1.5rem;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.95rem;
  }

  th,
  td {
    padding: 0.85rem 1rem;
    text-align: left;
  }

  thead th {
    background: #f9fafb;
    font-weight: 400;
    color: #374151;
    border-bottom: 1px solid #d1d5db;
    text-transform: none;
    font-size: 0.95rem;
  }

  tbody tr {
    border-bottom: 1px solid #f3f4f6;
  }

  tbody tr:last-child {
    border-bottom: none;
  }

  td.actions {
    white-space: nowrap;
    text-align: right;
  }

  .action {
    background: none;
    border: none;
    padding: 0.35rem 0.7rem;
    margin: 0 0.2rem;
    border-radius: 4px;
    font-size: 0.9rem;
    cursor: pointer;
    color: #4b5563;
  }

  .action:hover {
    background: #f3f4f6;
  }

  .action.view {
    color: #2563eb;
  }

  .action.edit {
    color: #059669;
  }

  .action.delete {
    color: #dc2626;
  }

  .action.view:hover {
    background: #dbeafe;
  }

  .action.edit:hover {
    background: #d1fae5;
  }

  .action.delete:hover {
    background: #fee2e2;
  }

  /* Pagination Styles */
  .pagination-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem;
    background: transparent;
    border: none;
    border-radius: none;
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
