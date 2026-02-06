<script>
  import { onMount } from "svelte";
  import {
    faPlus,
    faTrash,
    faEye,
    faEye as faView,
    faEdit,
  } from "@fortawesome/free-solid-svg-icons";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";

  export let goTo;

  let courses = [];
  let loading = true;
  let message = "";

  // helper to format dates with month names (date only, no time)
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

  let searchQuery = "";

  // Filtered + sorted courses (stays alphabetical after search)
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

  <!-- Search bar (only shows when there are courses) -->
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
          {#each filteredCourses as course}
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
                  <FontAwesomeIcon icon={faView} /> View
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
    margin-left: 0 !important;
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

  /* Success message */
  .message.success {
    background: #ecfdf5;
    color: #065f46;
    padding: 0.8rem 1.2rem;
    border-radius: 6px;
    margin-bottom: 1.25rem;
  }

  /* Search bar */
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
</style>
