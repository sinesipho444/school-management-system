<script>
  import { faArrowLeft, faSave } from "@fortawesome/free-solid-svg-icons";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";

  export let goTo;

  let courseName = "";
  let startDate = "";
  let endDate = "";
  let monthlyFee = "";
  let registrationFee = "";

  let saving = false;
  let error = "";

  async function save() {
    if (!courseName || !startDate || !endDate || !monthlyFee || !registrationFee) {
      error = "All fields are required.";
      return;
    }

    saving = true;
    error = "";

    try {
      await window.api.saveCourse({
        courseName,
        startDate,
        endDate,
        monthlyFee,
        registrationFee,
      });

      alert("Course saved successfully ✓");
      goTo("Courses");
    } catch (err) {
      console.error(err);
      error = "Failed to save course ❌";
    } finally {
      saving = false;
    }
  }

  function clearForm() {
    courseName = "";
    startDate = "";
    endDate = "";
    monthlyFee = "";
    registrationFee = "";
    error = "";
  }
</script>

<div class="page-header">
  <h2>Add New Course</h2>
</div>

<div class="form-page">
  <button class="back-btn" on:click={() => goTo("Courses")}>
    <FontAwesomeIcon icon={faArrowLeft} /> Back
  </button>

  {#if error}
    <p class="hint error-hint">{error}</p>
  {/if}

  <form on:submit|preventDefault={save}>
    <section class="form-section">
      <h2>Course Information</h2>
      <div class="form-grid">

        <div class="field full-width">
          <label for="courseName">Course Name</label>
          <input
            id="courseName"
            type="text"
            placeholder="Enter course name"
            bind:value={courseName}
            required
          />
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
            placeholder="0.00"
            bind:value={monthlyFee}
            required
          />
        </div>

        <div class="field">
          <label for="registrationFee">Registration Fee (R)</label>
          <input
            id="registrationFee"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            bind:value={registrationFee}
            required
          />
        </div>

      </div>
    </section>

    <div class="actions">
      <button type="submit" class="save" disabled={saving}>
        <FontAwesomeIcon icon={faSave} />
        {saving ? "Saving..." : "Save Course"}
      </button>
      <button type="button" class="clear" on:click={clearForm}>Clear</button>
    </div>
  </form>
</div>

<style>
  :root {
    --bg-card: #ffffff;
    --primary: #f97316;
    --primary-dark: #c2410c;
    --text: #0f172a;
    --border: #e2e8f0;
  }

  .form-page {
    padding: 2rem 1rem;
    max-width: 1100px;
    margin: 0 auto;
    font-family: system-ui, sans-serif;
  }

  .page-header {
    background: transparent;
    padding: 1rem 1.25rem;
    border-radius: 8px;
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
    transition: background 0.2s, box-shadow 0.2s;
  }
  .back-btn:hover {
    background: #ffffff;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  }

  .form-section {
    background: var(--bg-card);
    padding: 2rem;
    border-radius: 12px;
    margin-bottom: 2rem;
    border: 1px solid var(--border);
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  }

  h2 {
    margin: 0 0 1.6rem;
    color: var(--primary);
    font-size: 1.45rem;
    font-weight: 600;
  }

  .hint { font-size: 0.95rem; margin: -0.8rem 0 1.6rem 0; }
  .error-hint {
    color: #f97316;
    background: #fee2e2;
    padding: 0.8rem 1.2rem;
    border-radius: 6px;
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
  .field.full-width { flex: 1 1 100%; }

  label {
    font-weight: 500;
    color: var(--text);
    font-size: 0.95rem;
  }

  input {
    width: 100%;
    padding: 0.85rem 1rem;
    border: 1px solid var(--border);
    border-radius: 8px;
    font-size: 1rem;
    box-sizing: border-box;
    transition: all 0.2s ease;
  }
  input:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(234, 88, 12, 0.18);
  }

  .actions {
    display: flex;
    gap: 1.4rem;
    margin-top: 2.8rem;
    justify-content: center;
  }

  .save {
    background: var(--primary);
    color: white;
    border: none;
    border-radius: 10px;
    padding: 1rem 2.4rem;
    font-weight: 600;
    cursor: pointer;
    font-size: 1.05rem;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    transition: background 0.2s ease;
    font-family: system-ui, sans-serif;
  }
  .save:hover { background: #c2410c; }
  .save:disabled { opacity: 0.6; cursor: not-allowed; }

  .clear {
    background: #e2e8f0;
    color: #334155;
    border: none;
    border-radius: 10px;
    padding: 1rem 2.4rem;
    font-weight: 600;
    cursor: pointer;
    font-size: 1.05rem;
    transition: background 0.2s ease;
    font-family: system-ui, sans-serif;
  }
  .clear:hover { background: #cbd5e1; }

  @media (max-width: 720px) {
    .form-grid { flex-direction: column; }
    .form-section { padding: 1.6rem; }
    .actions { flex-direction: column; }
  }
</style>