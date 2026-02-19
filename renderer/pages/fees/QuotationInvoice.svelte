<script>
  import { onMount } from "svelte";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";
  import {
    faFilePdf,
    faSpinner,
    faArrowLeft,
    faUser,
    faBookOpen,
    faCheckCircle,
  } from "@fortawesome/free-solid-svg-icons";

  export let goTo;

  let students = [];
  let courses = [];
  let loading = true;
  let generating = false;
  let error = "";
  let successMsg = "";

  let selectedStudentId = "";
  let selectedCourseId = "";

  onMount(async () => {
    try {
      const [studentsData, coursesData] = await Promise.all([
        window.api.getStudents(),
        window.api.getCourses(),
      ]);
      students = studentsData;
      courses  = coursesData;
    } catch (e) {
      error = "Failed to load data.";
    } finally {
      loading = false;
    }
  });

  // Derived from DB — no manual input needed
  $: selectedStudent = students.find((s) => s.id === parseInt(selectedStudentId));
  $: selectedCourse  = courses.find((c)  => c.id === parseInt(selectedCourseId));

  // Bill To — auto from student
  $: billToTitle    = selectedStudent?.title || "Mr.";
  $: billToName     = selectedStudent ? `${selectedStudent.name} ${selectedStudent.surname}` : "";
  $: billToAddress1 = selectedStudent
      ? [selectedStudent.street_number, selectedStudent.street_name].filter(Boolean).join(" ")
      : "";
  $: billToAddress2 = selectedStudent?.town || selectedStudent?.city || "";

  // Programme — auto from course
  $: programme = selectedCourse ? selectedCourse.course_name.toUpperCase() : "";

  // Fees — auto from course DB
  $: registrationFee = selectedCourse ? (selectedCourse.registration_fee || 0) : 0;
  $: monthlyFee      = selectedCourse ? (selectedCourse.monthly_fee || 0) : 0;
  $: depositFee      = 1000; // fixed deposit

  // Months — auto from course dates
  $: numberOfMonths = (() => {
    if (!selectedCourse?.start_date || !selectedCourse?.end_date) return 12;
    const s = new Date(selectedCourse.start_date);
    const e = new Date(selectedCourse.end_date);
    let m = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth());
    if (e.getDate() < s.getDate()) m -= 1;
    return Math.max(m, 1);
  })();

  // Totals
  $: monthlyTotal = monthlyFee * numberOfMonths;
  $: grandTotal   = registrationFee + depositFee + monthlyTotal;

  // Ready to generate?
  $: isReady = !!selectedStudent && !!selectedCourse;

  function fmtR(val) {
    const n = parseFloat(val) || 0;
    return "R " + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  async function handleGenerate() {
    error = "";
    successMsg = "";
    if (!isReady) { error = "Please select both a student and a course."; return; }

    generating = true;
    try {
      const result = await window.api.generateQuotationInvoicePDF({
        billTo: {
          title:    billToTitle,
          name:     billToName,
          address1: billToAddress1,
          address2: billToAddress2,
        },
        programme,
        fees: {
          registrationFee,
          depositFee,
          monthlyFee,
          numberOfMonths,
          monthlyTotal,
          grandTotal,
        },
      });

      if (result && result.path) {
        await window.api.openPDF(result.path);
        successMsg = `Invoice generated: ${result.fileName}`;
      } else {
        error = "Failed to generate invoice PDF.";
      }
    } catch (e) {
      console.error(e);
      error = e?.message || "An error occurred.";
    } finally {
      generating = false;
    }
  }
</script>

<!-- Header -->
<div class="header-container">
  <div class="header-left">
    <button class="back-btn" on:click={() => goTo("Fees")}>
      <FontAwesomeIcon icon={faArrowLeft} /> Back
    </button>
    <h2>Quotation Invoice</h2>
  </div>
</div>

<div class="invoice-page">
  {#if loading}
    <p class="loading">Loading data...</p>
  {:else}

    {#if error}      <div class="alert error">{error}</div>   {/if}
    {#if successMsg} <div class="alert success">{successMsg}</div> {/if}

    <!-- The two selection dropdowns — ONLY inputs shown -->
    <div class="select-grid">

      <div class="select-card">
        <div class="select-card-icon"><FontAwesomeIcon icon={faUser} /></div>
        <div class="select-card-body">
          <label for="student-sel">Student</label>
          <select id="student-sel" bind:value={selectedStudentId}>
            <option value="">— Select a student —</option>
            {#each students as s}
              <option value={s.id}>{s.surname}, {s.name} ({s.student_number})</option>
            {/each}
          </select>
        </div>
      </div>

      <div class="select-card">
        <div class="select-card-icon"><FontAwesomeIcon icon={faBookOpen} /></div>
        <div class="select-card-body">
          <label for="course-sel">Course / Programme</label>
          <select id="course-sel" bind:value={selectedCourseId}>
            <option value="">— Select a course —</option>
            {#each courses as c}
              <option value={c.id}>{c.course_name}</option>
            {/each}
          </select>
        </div>
      </div>

    </div>

    <!-- Preview panel — only shown once both are selected -->
    {#if isReady}
      <div class="preview-panel">
        <div class="preview-header">
          <FontAwesomeIcon icon={faCheckCircle} />
          <span>Invoice Preview</span>
        </div>

        <div class="preview-body">

          <!-- Bill To -->
          <div class="preview-section">
            <h4>Bill To</h4>
            <div class="preview-line"><span>{billToTitle} {billToName}</span></div>
            {#if billToAddress1}<div class="preview-line muted"><span>{billToAddress1}</span></div>{/if}
            {#if billToAddress2}<div class="preview-line muted"><span>{billToAddress2}</span></div>{/if}
          </div>

          <!-- Programme -->
          <div class="preview-section">
            <h4>Programme / Course</h4>
            <div class="preview-line"><span>{programme}</span></div>
            <div class="preview-line muted"><span>Duration: {numberOfMonths} month{numberOfMonths !== 1 ? 's' : ''}</span></div>
          </div>

          <!-- Fees breakdown -->
          <div class="preview-section fees-section">
            <h4>Fee Breakdown</h4>
            <div class="fee-row"><span>Registration fees</span><span>{fmtR(registrationFee)}</span></div>
            <div class="fee-row"><span>Deposit fees</span><span>{fmtR(depositFee)}</span></div>
            <div class="fee-row"><span>Monthly fees × {numberOfMonths}</span><span>{fmtR(monthlyTotal)}</span></div>
            <div class="fee-row total-row"><span>Total Fees Payable</span><span class="total-val">{fmtR(grandTotal)}</span></div>
          </div>

        </div>
      </div>
    {/if}

    <!-- Actions -->
    <div class="form-actions">
      <button class="btn-cancel" on:click={() => goTo("Fees")} disabled={generating}>
        Cancel
      </button>
      <button class="btn-generate" on:click={handleGenerate}
        disabled={generating || !isReady}>
        {#if generating}
          <FontAwesomeIcon icon={faSpinner} spin /> Generating...
        {:else}
          <FontAwesomeIcon icon={faFilePdf} /> Generate Invoice
        {/if}
      </button>
    </div>

  {/if}
</div>

<style>
  .header-container { display: flex; align-items: center; padding: 0; margin-top: 0; margin-left: 15px; margin-bottom: 0.75rem; }
  .header-left { display: flex; align-items: center; gap: 1rem; }
  h2 { margin: 0; font-size: 1.6rem; font-weight: 600; color: #1f2937; font-family: system-ui, sans-serif; }

  .back-btn {
    display: flex; align-items: center; gap: 0.4rem; background: none; border: none;
    font-weight: bold; border-radius: 6px; padding: 0.4rem 0.9rem; font-size: 1rem;
    color: #374151; cursor: pointer; transition: all 0.2s; font-family: system-ui, sans-serif;
  }
  .back-btn:hover { background: #f3f4f6; }

  .invoice-page { padding: 1rem 1.5rem 2rem; max-width: 860px; margin: 0 auto; font-family: system-ui, sans-serif; }
  .loading { text-align: center; padding: 4rem; color: #6b7280; font-size: 1.1rem; }

  .alert { padding: 0.85rem 1rem; border-radius: 6px; font-size: 0.9rem; margin-bottom: 1.2rem; }
  .alert.error   { background: #fee2e2; color: #dc2626; border: 1px solid #fecaca; }
  .alert.success { background: #d1fae5; color: #065f46; border: 1px solid #a7f3d0; }

  /* ── Two selection cards ── */
  .select-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
    margin-bottom: 1.25rem;
  }

  .select-card {
    display: flex;
    align-items: flex-start;
    gap: 0.85rem;
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 10px;
    padding: 1.25rem 1.4rem;
  }

  .select-card-icon {
    margin-top: 0.3rem;
    font-size: 1.1rem;
    color: #ea580c;
    flex-shrink: 0;
  }

  .select-card-body { flex: 1; }

  label {
    display: block;
    font-size: 0.875rem;
    font-weight: 600;
    color: #374151;
    margin-bottom: 0.4rem;
  }

  select {
    width: 100%;
    padding: 0.65rem 0.85rem;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    font-size: 0.9rem;
    font-family: system-ui, sans-serif;
    color: #111827;
    background: white;
    box-sizing: border-box;
    transition: border-color 0.2s;
  }
  select:focus { outline: none; border-color: #ea580c; box-shadow: 0 0 0 3px rgba(234,88,12,0.1); }

  /* ── Preview panel ── */
  .preview-panel {
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 10px;
    margin-bottom: 1.25rem;
    overflow: hidden;
  }

  .preview-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: #1B2A4A;
    color: white;
    padding: 0.75rem 1.4rem;
    font-size: 0.9rem;
    font-weight: 600;
  }

  .preview-body {
    display: grid;
    grid-template-columns: 1fr 1fr 1.2fr;
    gap: 0;
  }

  .preview-section {
    padding: 1.25rem 1.4rem;
    border-right: 1px solid #f3f4f6;
  }
  .preview-section:last-child { border-right: none; }

  .preview-section h4 {
    margin: 0 0 0.65rem 0;
    font-size: 0.75rem;
    font-weight: 600;
    color: #9a3412;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .preview-line { font-size: 0.9rem; color: #111827; font-weight: 500; margin-bottom: 0.2rem; }
  .preview-line.muted { color: #6b7280; font-weight: 400; font-size: 0.85rem; }

  /* Fees section */
  .fees-section { background: #fafafa; }

  .fee-row {
    display: flex;
    justify-content: space-between;
    font-size: 0.85rem;
    color: #4b5563;
    padding: 0.2rem 0;
    border-bottom: 1px solid #f3f4f6;
  }
  .fee-row:last-child { border-bottom: none; }

  .total-row {
    margin-top: 0.4rem;
    padding-top: 0.5rem;
    border-top: 2px solid #e5e7eb !important;
    border-bottom: none !important;
    font-weight: 700;
    color: #111827;
  }
  .total-val { color: #ea580c; font-size: 1rem; font-weight: 700; }

  /* ── Actions ── */
  .form-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.5rem; }

  .btn-cancel {
    background: white; border: 1px solid #d1d5db; color: #374151;
    padding: 0.65rem 1.4rem; border-radius: 6px; font-size: 0.95rem;
    cursor: pointer; font-family: system-ui, sans-serif; transition: all 0.2s;
  }
  .btn-cancel:hover:not(:disabled) { background: #f3f4f6; }

  .btn-generate {
    display: flex; align-items: center; gap: 0.5rem;
    background: #ea580c; color: white; border: none;
    padding: 0.65rem 1.5rem; border-radius: 6px; font-size: 0.95rem;
    font-weight: 500; cursor: pointer; font-family: system-ui, sans-serif; transition: all 0.2s;
  }
  .btn-generate:hover:not(:disabled) { background: #c2410c; }
  .btn-generate:disabled, .btn-cancel:disabled { opacity: 0.5; cursor: not-allowed; }
</style> 