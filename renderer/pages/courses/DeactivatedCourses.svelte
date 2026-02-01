<script>
  import { onMount } from "svelte";
  import { faArrowLeft, faCheck } from "@fortawesome/free-solid-svg-icons";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";

  export let goTo;

  let deactivatedCourses = [];
  let loading = true;
  let activatingId = null;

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
  }

  onMount(fetchDeactivated);
</script>

  <div class="page-header">
    <h2>Deactivated Courses</h2>
  </div>

<div class="page-wrapper">
  <!-- Back button -->
  <div class="top-bar">
    <button class="btn secondary" on:click={() => goTo("Courses")}>
      <FontAwesomeIcon icon={faArrowLeft} />
      Back 
    </button>
  </div>



  {#if loading}
    <div class="state-text">Loading…</div>
  {:else if deactivatedCourses.length === 0}
    <div class="state-text">No deactivated courses found.</div>
  {:else}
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
  {#each deactivatedCourses as course}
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
  {/if}
</div>

<style>
  .page-wrapper {
    padding: 1.5rem;
    max-width: 1400px;
    margin: 0 auto;
    font-family: system-ui, sans-serif;
  }

  .top-bar {
    margin-bottom: 1rem;
  }

  .page-header {
    background: #ffffff;
    padding: 1rem 1.25rem;
    border-radius: 8px;
    border: 1px solid #e5e7eb;
    margin-bottom: 1.25rem;
  }

  .page-header h2 {
    margin: 0;
    font-size: 1.4rem;
    font-weight: 600;
    color: #111827;
    font-family: system-ui, sans-serif;
  }

  .btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.55rem 1.1rem;
    border-radius: 6px;
    border: none;
    font-size: 0.9rem;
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
</style>
