<script>
  import { onMount } from "svelte";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";
  import { faArrowLeft, faEye } from "@fortawesome/free-solid-svg-icons";

  export let courseId;
  export let goTo;

  let course = null;
  let students = [];
  let loading = true;
  let error = "";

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

  const calculateTotalFee = (monthlyFee, startDate, endDate) => {
    if (!startDate || !endDate) return monthlyFee;
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end <= start) return monthlyFee;

    let months =
      (end.getFullYear() - start.getFullYear()) * 12 +
      (end.getMonth() - start.getMonth());

    if (end.getDate() < start.getDate()) {
      months -= 1;
    }

    months = Math.max(months, 1);

    return monthlyFee * months;
  };

  onMount(async () => {
    try {
      [course, students] = await Promise.all([
        window.api.getCourseById(courseId),
        window.api.getCourseStudentsWithFees(courseId),
      ]);

      if (!course) {
        error = "Course not found";
      }
    } catch (e) {
      console.error("Failed to load data:", e);
      error = "Failed to load data";
    } finally {
      loading = false;
    }
  });

let searchQuery = "";

$: filteredStudents = students.filter(student => {
  if (!searchQuery.trim()) return true;
  const query = searchQuery.toLowerCase();
  return (
    (student.student_number || "").toLowerCase().includes(query) ||
    (student.name || "").toLowerCase().includes(query) ||
    (student.surname || "").toLowerCase().includes(query)
  );
});
</script>



<div class="course-fees-page">
  <div class="actions-wrapper">
    <button class="back-btn" on:click={() => goTo("Fees")}>
      <FontAwesomeIcon icon={faArrowLeft} />
      Back
    </button>
  </div>

<div class="header-container header">
  <div class="header-content">
    <h2>{course ? course.course_name : "Programme Fees"}</h2>
    {#if course}
      <div class="course-info">
        <span
          >Duration: {calculateDuration(
            course.start_date,
            course.end_date,
          )}</span
        >
        <span>•</span>
        <span>Monthly Fee: R {course.monthly_fee.toFixed(2)}</span>
      </div>
    {/if}
  </div>
</div>



  {#if loading}
    <p class="loading">Loading...</p>
  {:else if error}
    <p class="empty error">{error}</p>
  {:else if students.length === 0}
    <p class="empty">No students enrolled in this programme</p>
  {:else}

<div class="search-wrapper">
  <input 
    type="text" 
    class="search-input" 
    placeholder="Search by student number or name..."
    bind:value={searchQuery}
  />
</div>

    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>Student Number</th>
            <th>Student Name</th>
            <th>Duration</th>
            <th>Total Fee</th>
            <th>Paid</th>
            <th>Remaining</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {#each filteredStudents as student (student.uuid)}
            {@const duration = calculateDuration(
              course.start_date,
              course.end_date,
            )}
            {@const totalFee = calculateTotalFee(
              course.monthly_fee,
              course.start_date,
              course.end_date,
            )}
            {@const monthlyPaid = student.monthly_paid || 0}  
  {@const remaining = totalFee - monthlyPaid}        
  <tr>
    <td class="student-number">{student.student_number}</td>
    <td class="student-name">{student.surname}, {student.name}</td>
    <td>{duration}</td>
    <td class="fee">R {totalFee.toFixed(2)}</td>
    <td class="paid">R {monthlyPaid.toFixed(2)}</td>  
    <td class="remaining" class:overdue={remaining > 0}>
      R {remaining.toFixed(2)}                        
    </td>
              <td class="actions">
                <button
                  class="action view"
                  title="View"
                  on:click={() =>
                    goTo("ViewStudentFee", {
                      studentUuid: student.uuid,
                      courseId: course.id,
                    })}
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
  .course-fees-page {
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

  .course-info {
    color: #6b7280;
    font-size: 0.9rem;
    display: flex;
    gap: 0.75rem;
    align-items: center;
  }

  .actions-wrapper {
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
    margin-bottom: 20px;
  }

  .search-input:focus {
    outline: none;
    border-color: #ea580c;
    box-shadow: 0 0 0 3px rgba(234, 88, 12, 0.1);
  }


  /* .btn {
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
  } */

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

  .student-number {
    font-weight: 400;
    color: #6b7280;
  }

  .student-name {
    font-weight: 500;
    color: #1f2937;
  }

  .fee,
  .paid {
    font-weight: 600;
    color: #374151;
  }

  .remaining {
    font-weight: 700;
    color: #16a34a;
  }

  .remaining.overdue {
    color: #dc2626;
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
