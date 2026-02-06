<script>
  import { onMount } from "svelte";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";
  import { faEye } from "@fortawesome/free-solid-svg-icons";

  export let goTo;

  let courses = [];
  let loading = true;
  let error = "";
  let searchQuery = "";

  const calculateDuration = (startDate, endDate) => {
    if (!startDate || !endDate) return "—";
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end <= start) return "—";

    let months =
      (end.getFullYear() - start.getFullYear()) * 12 +
      (end.getMonth() - start.getMonth());

    if (end.getDate() < start.getDate()) {
      months -= 1;
    }

    months = Math.max(months, 0);

    return `${months} month${months !== 1 ? "s" : ""}`;
  };

  onMount(async () => {
    try {
      const data = await window.api.getCoursesWithStudents();
      courses = data.map((course) => ({
        ...course,
        duration: calculateDuration(course.start_date, course.end_date),
      }));
    } catch (e) {
      console.error("Failed to load courses:", e);
      error = "Failed to load courses";
    } finally {
      loading = false;
    }
  });

  $: filteredCourses = courses.filter((course) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (course.course_name || "").toLowerCase().includes(query);
  });
</script>

<div class="header-container header">
  <h2>Student Fees Management</h2>
</div>

<div class="fees-page">
  {#if loading}
    <p class="loading">Loading programmes...</p>
  {:else if error}
    <p class="empty error">{error}</p>
  {:else if courses.length === 0}
    <p class="empty">No active programmes found</p>
  {:else}
    <div class="search-wrapper">
      <input
        type="text"
        class="search-input"
        placeholder="Search programmes..."
        bind:value={searchQuery}
      />
    </div>
    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>Programme Name</th>
            <th>Duration</th>
            <th>Monthly Fee</th>
            <th>Students Enrolled</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {#each filteredCourses as course (course.id)}
            <tr>
              <td class="course-name">{course.course_name}</td>
              <td>{course.duration}</td>
              <td class="fee">R {course.monthly_fee.toFixed(2)}</td>
              <td class="student-count">{course.student_count}</td>
              <td class="actions">
                <button
                  class="action view"
                  title="View"
                  on:click={() =>
                    goTo("StudentCourseFees", { courseId: course.id })}
                >
                  <FontAwesomeIcon icon={faEye} /> View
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
  .fees-page {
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

  .loading,
  .empty {
    text-align: center;
    padding: 4rem 1rem;
    color: #6b7280;
    font-size: 1.1rem;
  }

  .empty.error {
    color: #dc2626;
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

  .course-name {
    font-weight: 500;
    color: #1f2937;
  }

  .search-input {
    width: 60%;
    padding: 0.75rem 1rem;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    font-size: 0.95rem;
    font-family: system-ui, sans-serif;
    transition: border-color 0.2s;
    margin-bottom: 20px;
  }

  .search-input:focus {
    outline: none;
    border-color: #ea580c;
    box-shadow: 0 0 0 3px rgba(234, 88, 12, 0.1);
  }

  .fee {
    font-weight: 600;
    color: #ea580c;
  }

  .student-count {
    text-align: left;
    font-weight: 400;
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

  .action.view:hover {
    background: #dbeafe;
  }
</style>
