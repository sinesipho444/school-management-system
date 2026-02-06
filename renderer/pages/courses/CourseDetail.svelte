<script>
  import { onMount } from "svelte";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";
  import {
    faArrowLeft,
    faPlus,
    faTrash,
  } from "@fortawesome/free-solid-svg-icons";

  export let courseId;
  export let goTo;

  let course = null;
  let loading = true;
  let error = "";

  // enrolment state
  let unenrolled = []; // students available to assign
  let enrolled = []; // students already on this course
  let selectedStudentId = ""; // dropdown value
  let enrolling = false; // button busy state
  let enrolError = ""; // inline error under dropdown

  /* ---- helpers ---- */
  const show = (v) => (v === null || v === undefined || v === "" ? "—" : v);

  const formatDate = (dateStr) => {
    if (!dateStr || dateStr === "—") return "—";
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
      return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
    } catch {
      return dateStr;
    }
  };

  // If the course ends before the start day in the final month,
  // that last month does not count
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

  /* ---- fetch enrolment lists ---- */
  async function fetchEnrolmentData() {
    try {
      [unenrolled, enrolled] = await Promise.all([
        window.api.getUnenrolledStudents(),
        window.api.getCourseStudents(courseId),
      ]);
    } catch (e) {
      console.error("Failed to fetch enrolment data:", e);
    }
  }

  /* ---- enrol a student ---- */
  async function handleEnrol() {
    if (!selectedStudentId) {
      enrolError = "Please select a student first.";
      return;
    }
    enrolError = "";
    enrolling = true;
    try {
      await window.api.enrolStudent({
        courseId,
        studentId: Number(selectedStudentId),
      });
      selectedStudentId = "";
      await fetchEnrolmentData();
    } catch (e) {
      enrolError = e.message || "Failed to enrol student.";
    } finally {
      enrolling = false;
    }
  }

  /* ---- remove a student ---- */
  async function handleRemove(studentId) {
    if (!confirm("Remove this student from the course?")) return;
    try {
      await window.api.removeStudentFromCourse({
        courseId,
        studentId,
      });
      await fetchEnrolmentData();
    } catch (e) {
      console.error("Failed to remove student:", e);
    }
  }

  /* ---- mount ---- */
  onMount(async () => {
    try {
      if (!courseId) {
        error = "Invalid course ID";
        loading = false;
        return;
      }

      const result = await window.api.getCourseById(courseId);

      if (!result) {
        error = "Course not found";
      } else {
        course = {
          ...result,
          course_name: result.course_name || "—",
          start_date: result.start_date || "—",
          end_date: result.end_date || "—",
          monthly_fee: result.monthly_fee || "—",
          created_at: result.created_at || "—",
          updated_at: result.updated_at || "—",
          duration: calculateDuration(result.start_date, result.end_date),
        };

        // load enrolment data in parallel after course is confirmed valid
        await fetchEnrolmentData();
      }
    } catch (e) {
      console.error("❌ Failed to load course:", e);
      error = "Failed to load course";
    } finally {
      loading = false;
    }
  });
</script>

<div class="detail-page">
  <!-- back button -->
  <button class="back-btn" on:click={() => goTo("Courses")}>
    <FontAwesomeIcon icon={faArrowLeft} />
    Back
  </button>

  {#if loading}
    <p class="state-text">Loading…</p>
  {:else if error}
    <p class="state-text error">{error}</p>
  {:else if course}
    <!-- ===== COURSE DETAILS TABLE ===== -->
    <div class="table-section">
      <h3>Course Details</h3>
      <table class="details-table">
        <tr>
          <td class="label">Programme Name</td>
          <td>{show(course.course_name)}</td>
        </tr>
        <tr>
          <td class="label">Duration</td>
          <td>{show(course.duration)}</td>
        </tr>
        <tr>
          <td class="label">Start Date</td>
          <td>{formatDate(course.start_date)}</td>
        </tr>
        <tr>
          <td class="label">End Date</td>
          <td>{formatDate(course.end_date)}</td>
        </tr>
        <tr>
          <td class="label">Monthly Fee</td>
          <td>R {show(course.monthly_fee)}</td>
        </tr>
        <tr>
          <td class="label">Created At</td>
          <td>{formatDate(course.created_at)}</td>
        </tr>
        <tr>
          <td class="label">Last Updated</td>
          <td>{formatDate(course.updated_at)}</td>
        </tr>
      </table>
    </div>

    <!-- ===== ASSIGN STUDENT ===== -->
    <div class="table-section assign-section">
      <h3>Assign Student</h3>

      <div class="assign-row">
        <select
          bind:value={selectedStudentId}
          class="assign-select"
          disabled={unenrolled.length === 0}
        >
          <option value="">
            {unenrolled.length === 0
              ? "No students available"
              : "Select a student…"}
          </option>
          {#each unenrolled as s}
            <option value={s.id}>
              {s.student_number} — {s.surname}, {s.name}
            </option>
          {/each}
        </select>

        <button
          class="btn-assign"
          on:click={handleEnrol}
          disabled={enrolling || unenrolled.length === 0}
        >
          <FontAwesomeIcon icon={faPlus} />
          {enrolling ? "Adding…" : "Add"}
        </button>
      </div>

      {#if enrolError}
        <p class="enrol-error">{enrolError}</p>
      {/if}
    </div>

    <!-- ===== ENROLLED STUDENTS TABLE ===== -->
    <div class="table-section">
      <h3>Students in this Course</h3>

      {#if enrolled.length === 0}
        <p class="empty-text">No students are enrolled in this course yet.</p>
      {:else}
        <div class="enrolled-table-wrap">
          <table class="enrolled-table">
            <thead>
              <tr>
                <th>Student No.</th>
                <th>Name</th>
                <th>Email</th>
                <th class="col-action">Action</th>
              </tr>
            </thead>
            <tbody>
              {#each enrolled as s}
                <tr>
                  <td>{s.student_number}</td>
                  <td>{s.surname}, {s.name}</td>
                  <td>{show(s.email)}</td>
                  <td class="col-action">
                    <button
                      class="btn-remove"
                      on:click={() => handleRemove(s.id)}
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
  {:else}
    <p class="state-text error">Course not found</p>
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
  /* ---- page shell ---- */
  .detail-page {
    padding: 2rem;
    max-width: 900px;
    margin: auto;
    font-family: "Segoe UI", sans-serif;
    color: #111827;
    min-height: 100vh;
  }

  /* ---- back button ---- */
  .back-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    background: transparent;
    border: none;
    font-size: 0.95rem;
    font-weight: 600;
    padding: 0.5rem 1.25rem;
    border-radius: 8px;
    cursor: pointer;
    margin-bottom: 1rem;
    color: #111827;
  }
  .back-btn:hover {
    /* background: #f3f4f6; */
    background: #ffffff;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  }

  /* ---- shared card wrapper ---- */
  .table-section {
    background: #fff;
    padding: 1.5rem 2rem;
    border-radius: 12px;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
    margin-bottom: 1.5rem;
  }
  .table-section h3 {
    font-size: 1.35rem;
    margin-bottom: 1rem;
    border-left: 4px solid #ea580c;
    padding-left: 0.5rem;
    color: #1f2937;
  }

  /* ---- course details two-col table ---- */
  .details-table {
    width: 100%;
    border-collapse: collapse;
  }
  .details-table td {
    padding: 0.65rem 0.75rem;
  }
  .details-table .label {
    font-weight: 600;
    color: #6b7280;
    width: 180px;
  }

  /* ---- assign section ---- */
  /* .assign-section {
    /* slight top-margin already handled by margin-bottom on previous card 
  } */
  .assign-row {
    display: flex;
    gap: 0.75rem;
    align-items: center;
    flex-wrap: wrap;
  }
  .assign-select {
    flex: 1;
    min-width: 260px;
    padding: 0.6rem 0.85rem;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    font-size: 0.95rem;
    color: #374151;
    background: #fff;
    cursor: pointer;
    outline: none;
    transition: border-color 0.2s;
  }
  .assign-select:focus {
    border-color: #ea580c;
  }
  .assign-select:disabled {
    background: #f3f4f6;
    color: #9ca3af;
    cursor: not-allowed;
  }

  .btn-assign {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.6rem 1.2rem;
    background: #ea580c;
    color: #fff;
    border: none;
    border-radius: 6px;
    font-size: 0.95rem;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.2s;
    white-space: nowrap;
  }
  .btn-assign:hover {
    background: #c2410c;
  }
  .btn-assign:disabled {
    background: #9ca3af;
    cursor: not-allowed;
  }

  .enrol-error {
    margin-top: 0.5rem;
    color: #dc2626;
    font-size: 0.875rem;
  }

  /* ---- enrolled students table ---- */
  .empty-text {
    color: #6b7280;
    font-size: 0.95rem;
    padding: 0.5rem 0;
  }

  .enrolled-table-wrap {
    overflow-x: auto;
  }
  .enrolled-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.92rem;
  }
  .enrolled-table thead th {
    background: #f9fafb;
    font-weight: 500;
    color: #374151;
    padding: 0.7rem 0.85rem;
    text-align: left;
    border-bottom: 1px solid #e5e7eb;
  }
  .enrolled-table tbody td {
    padding: 0.7rem 0.85rem;
    border-bottom: 1px solid #f3f4f6;
    color: #374151;
  }
  .enrolled-table tbody tr:last-child td {
    border-bottom: none;
  }
  .col-action {
    text-align: right;
    white-space: nowrap;
  }

  .btn-remove {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.35rem 0.7rem;
    background: none;
    border: none;
    border-radius: 4px;
    font-size: 0.88rem;
    color: #dc2626;
    cursor: pointer;
    transition: background 0.15s;
  }
  .btn-remove:hover {
    background: #fee2e2;
  }

  /* ---- status texts ---- */
  .state-text {
    text-align: center;
    padding: 2rem;
    color: #6b7280;
  }
  .state-text.error {
    color: #dc2626;
    font-weight: 600;
  }
</style>
