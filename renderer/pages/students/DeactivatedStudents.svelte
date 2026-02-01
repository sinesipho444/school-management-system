<script>
  import { onMount } from "svelte";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";
  import { faEye, faCheck, faArrowLeft } from "@fortawesome/free-solid-svg-icons";

  export let goTo;

  let students = [];
  let message = "";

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

    // remove from table instantly
    students = students.filter((s) => s.id !== student.id);

    setTimeout(() => (message = ""), 3000);
  }

  function handleView(student) {
    goTo("StudentDetail", { studentId: student.id });
  }

  onMount(loadStudents);
</script>

  <div class="page-header">
    <h2>Deactivated Students</h2>
  </div>

<div class="student-page">
  <div class="top-bar">
    <button class="btn secondary" on:click={() => goTo("Students")}>
    <FontAwesomeIcon icon={faArrowLeft} />
      Back 
    </button>
  </div>

  {#if message}
    <div class="success-message">{message}</div>
  {/if}

  {#if students.length > 0}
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
          {#each students as student}
            <tr>
              <td>{student.student_number}</td>
              <td>{student.name}</td>
              <td>{student.surname}</td>
              <td>{student.email || "—"}</td>
              <td class="actions-cell">
                <!-- <button
                  class="action-btn"
                  on:click={() => handleView(student)}
                  title="View" 
                >
                  <FontAwesomeIcon icon={faEye} />
                </button> -->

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
  {:else}
    <div class="empty-state">
      <p>No deactivated students.</p>
    </div>
  {/if}
</div>

<style>
  /* SAME STYLES AS Students.svelte */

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

  .header-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    gap: 16px;
    flex-wrap: wrap;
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
</style>
