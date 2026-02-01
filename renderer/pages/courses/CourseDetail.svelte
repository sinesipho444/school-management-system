<script>
  import { onMount } from "svelte";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";
  import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";

  export let courseId;
  export let goTo;

  let course = null;
  let loading = true;
  let error = "";

  
  const show = (v) => (v === null || v === undefined || v === "" ? "—" : v);


const formatDate = (dateStr) => {
  if (!dateStr || dateStr === "—") return "—";

  try {
    const date = new Date(dateStr);
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();

    return `${day} ${month} ${year}`;
  } catch {
    return dateStr;
  }
};


  //  duration calculator 
  const calculateDuration = (startDate, endDate) => {
    if (!startDate || !endDate) return "—";

    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffMs = end - start;

    if (diffMs <= 0) return "—";

    const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    const weeks = Math.ceil(days / 7);

    if (weeks <= 3) {
      return `${weeks} week${weeks > 1 ? "s" : ""}`;
    }

    const months = Math.ceil(weeks / 4);
    return `${months} month${months > 1 ? "s" : ""}`;
  };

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
  <button class="back-btn" on:click={() => goTo("Courses")}>
    <FontAwesomeIcon icon={faArrowLeft} />
    Back
  </button>

  {#if loading}
    <p class="state-text">Loading…</p>
  {:else if error}
    <p class="state-text error">{error}</p>
  {:else if course}
    <div class="table-section">
      <h3>Course Details</h3>
      <table>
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
  {:else}
    <p class="state-text error">Course not found</p>
  {/if}
</div>

<style>
  .detail-page {
    padding: 2rem;
    max-width: 900px;
    margin: auto;
    font-family: "Segoe UI", sans-serif;
    color: #111827;
    min-height: 100vh;
  }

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
    margin-bottom: 2rem;
  }

  .table-section {
    background: #fff;
    padding: 1.5rem 2rem;
    border-radius: 12px;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
  }

  .table-section h3 {
    font-size: 1.35rem;
    margin-bottom: 1rem;
    border-left: 4px solid #ea580c;
    padding-left: 0.5rem;
  }

  table {
    width: 100%;
    border-collapse: collapse;
  }

  td {
    padding: 0.65rem 0.75rem;
  }

  .label {
    font-weight: 600;
    color: #6b7280;
    width: 180px;
  }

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
