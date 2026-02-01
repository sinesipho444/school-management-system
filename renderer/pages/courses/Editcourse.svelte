<script>
  import { onMount } from "svelte";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";
  import { faArrowLeft, faSave } from "@fortawesome/free-solid-svg-icons";

  export let courseId;
  export let goTo;

  let loading = true;
  let saving = false;
  let error = null;

  
  let courseName = "";
  let startDate = "";
  let endDate = "";
  let monthlyFee = "";
  let isActive = true;

  
  function validateAllFields() {
    const requiredFields = [
      ["course name", courseName],
      ["start date", startDate],
      ["end date", endDate],
      ["monthly fee", monthlyFee],
    ];

    for (const [label, value] of requiredFields) {
      if (!value || String(value).trim() === "") {
        error = `Missing required field: ${label}`;
        return false;
      }
    }

    
    if (new Date(endDate) <= new Date(startDate)) {
      error = "End date must be after start date";
      return false;
    }

    
    if (isNaN(monthlyFee) || Number(monthlyFee) <= 0) {
      error = "Monthly fee must be a positive number";
      return false;
    }

    return true;
  }

  
  onMount(async () => {
    if (!courseId) {
      error = "No course ID provided";
      loading = false;
      return;
    }

    try {
      const data = await window.api.getCourseById(courseId);
      if (!data) {
        error = "Course not found";
        loading = false;
        return;
      }

      // MAP DATA WITH FALLBACKS
      courseName = data.course_name ?? "";
      startDate = data.start_date ?? "";
      endDate = data.end_date ?? "";
      monthlyFee = data.monthly_fee ?? "";
      isActive = !!data.is_active;
    } catch {
      error = "Failed to load course data";
    } finally {
      loading = false;
    }
  });

  
  async function saveCourse() {
    error = null;

    if (!validateAllFields()) return;

    saving = true;
    try {
      const result = await window.api.updateCourse({
        course: {
          id: courseId,
          courseName,
          startDate,
          endDate,
          monthlyFee: Number(monthlyFee),
          isActive: isActive ? 1 : 0,
        },
      });

      console.log("Update result:", result);
      alert("Course updated successfully ✓");
      goTo("Courses");
    } catch (err) {
      console.error("Update error:", err);
      error = `Failed to save changes: ${err.message || err}`;
    } finally {
      saving = false;
    }
  }
</script>

  <div class="page-header">
    <h2>Edit Courses</h2>
  </div>
<!-- FORM -->
<div class="form-page">

  <button class="back-btn" on:click={() => goTo("Courses")}>
    <FontAwesomeIcon icon={faArrowLeft} /> Back
  </button>

  {#if loading}
    <p class="hint">Loading course data...</p>
  {:else if error}
    <p class="hint error">{error}</p>
  {:else}
    <form on:submit|preventDefault={saveCourse}>
      <!-- Course Info -->
      <div class="form-section">
        <h2>Course Info</h2>
        <div class="form-grid">
          <div class="field">
            <label for="courseName">Course Name</label>
            <input id="courseName" bind:value={courseName} required />
          </div>

          <div class="field">
            <label for="startDate">Start Date</label>
            <input id="startDate" type="date" bind:value={startDate} required />
          </div>

          <div class="field">
            <label for="endDate">End Date</label>
            <input id="endDate" type="date" bind:value={endDate} required />
          </div>

          <div class="field">
            <label for="monthlyFee">Monthly Fee (R)</label>
            <input
              id="monthlyFee"
              type="number"
              step="0.01"
              min="0"
              bind:value={monthlyFee}
              required
            />
          </div>
        </div>
      </div>

      <!-- Status -->
      <!-- <div class="form-section">
        <h2>Status</h2>
        <div class="form-grid">
          <div class="field">
            <label for="isActive">Active</label>
            <input id="isActive" type="checkbox" bind:checked={isActive} />
          </div>
        </div>
      </div> -->

      <div class="actions">
        <button type="submit" class="save" disabled={saving}>
          <FontAwesomeIcon icon={faSave} />
          {saving ? "Saving..." : "Save Changes"}
        </button>
        <button type="button" class="clear" on:click={() => goTo("Courses")}>
          Cancel
        </button>
      </div>
    </form>
  {/if}
</div>

<style>
  .form-page {
    padding: 2rem 1rem;
    max-width: 1100px;
    margin: 0 auto;
  }
  .back-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    background: transparent;
    border: none;
    font-weight: 400;
    font-size: 1.1rem;
    padding: 0.5rem 1.25rem;
    border-radius: 8px;
    cursor: pointer;
    margin-bottom: 1.5rem;
  }
  .back-btn:hover {
    background: #fff;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  }
  .form-section {
    background: #fff;
    padding: 2rem;
    border-radius: 12px;
    margin-bottom: 2rem;
    border: 1px solid #e2e8f0;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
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

  h1 {
    font-family: system-ui, sans-serif;
  }

  label {
    font-family: system-ui, sans-serif;
    font-weight: 600;
  }

  #startDate::value{
    font-family: system-ui, sans-serif;
  }

  h2 {
    margin: 0 0 1.6rem;
    color: #f97316;
    font-size: 1.45rem;
    font-family: system-ui, sans-serif;
  }
  .hint {
    color: #64748b;
    font-size: 0.95rem;
    margin: -0.8rem 0 1.6rem 0;
    font-family: system-ui, sans-serif;
  }
  .error {
    color: #dc2626;
    font-weight: 500;
    margin: 1rem 0;
    font-family: system-ui, sans-serif;
  }
  .form-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 1.6rem;
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    flex: 1 1 45%;
  }

  input {
    width: 100%;
    padding: 0.85rem 1rem;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 1rem;
    box-sizing: border-box;
  }
  input:focus {
    outline: none;
    border-color: #f97316;
    box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.18);
  }
  .actions {
    display: flex;
    gap: 1.4rem;
    margin-top: 2.8rem;
    justify-content: center;
  }
  .save {
    background: #f97316;
    color: white;
    border: none;
    border-radius: 10px;
    padding: 1rem 2.4rem;
    font-weight: 600;
    cursor: pointer;
    font-size: 1.05rem;
    font-family: system-ui, sans-serif;
  }
  .save:hover {
    background: #c2410c;
  }
  .save:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  .clear {
    background: #e2e8f0;
    color: #334155;
    border: none;
    border-radius: 10px;
    padding: 1rem 2.4rem;
    font-weight: 600;
    cursor: pointer;
    font-size: 1.05rem;
    font-family: system-ui, sans-serif;
  }
  .clear:hover {
    background: #cbd5e1;
  }
  @media (max-width: 720px) {
    .form-grid {
      flex-direction: column;
    }
    .form-section {
      padding: 1.6rem;
    }
  }
</style>
