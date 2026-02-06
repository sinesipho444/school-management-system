<script>
  import { onMount } from "svelte";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";
  import {
    faPlus,
    faEye,
    faEdit,
    faTrash,
    faFilePdf,
  } from "@fortawesome/free-solid-svg-icons";

  export let goTo;

  let students = [];
  let loading = true;
  let message = "";
  let generatingPDF = false;
  let pdfError = "";

  async function loadStudents() {
    try {
      students = await window.api.getStudents();
      // Sort alphabetically by surname, then by name
      students = students.sort((a, b) => {
        const surnameA = (a.surname || "").toLowerCase();
        const surnameB = (b.surname || "").toLowerCase();
        if (surnameA !== surnameB) return surnameA.localeCompare(surnameB);
        const nameA = (a.name || "").toLowerCase();
        const nameB = (b.name || "").toLowerCase();
        return nameA.localeCompare(nameB);
      });
    } catch (err) {
      console.error("Failed to load students:", err);
    } finally {
      loading = false;
    }
  }

  onMount(loadStudents);

  function handleEdit(student) {
    goTo("EditStudent", { id: student.id });
  }

  function handleView(student) {
    goTo("StudentDetail", { id: student.id });
  }

  async function handleDeactivate(student) {
    if (!confirm(`Deactivate ${student.name} ${student.surname}?`)) return;

    try {
      await window.api.deactivateStudent(student.id);
      // Remove from list and re-sort (optional but keeps order)
      students = students
        .filter((s) => s.id !== student.id)
        .sort((a, b) => {
          const surnameA = (a.surname || "").toLowerCase();
          const surnameB = (b.surname || "").toLowerCase();
          if (surnameA !== surnameB) return surnameA.localeCompare(surnameB);
          const nameA = (a.name || "").toLowerCase();
          const nameB = (b.name || "").toLowerCase();
          return nameA.localeCompare(nameB);
        });
      message = "Student deactivated successfully";
      setTimeout(() => (message = ""), 3000);
    } catch (err) {
      console.error("Failed to deactivate student:", err);
    }
  }

  async function handleDownloadPDF() {
    generatingPDF = true;
    pdfError = "";
    try {
      const result = await window.api.generateStudentsListPDF();
      if (!result?.path) throw new Error("PDF generation failed");
      await window.api.openPDF(result.path);
    } catch (e) {
      pdfError = e.message || "Failed to generate PDF";
      setTimeout(() => (pdfError = ""), 5000);
    } finally {
      generatingPDF = false;
    }
  }

  let searchQuery = "";

  // Filtered + sorted list (search works on the sorted version)
  $: filteredStudents = students
    .filter((student) => {
      if (!searchQuery.trim()) return true;
      const query = searchQuery.toLowerCase();
      return (
        (student.student_number || "").toLowerCase().includes(query) ||
        (student.name || "").toLowerCase().includes(query) ||
        (student.surname || "").toLowerCase().includes(query) ||
        (student.email || "").toLowerCase().includes(query)
      );
    })
    // Keep alphabetical order after filtering
    .sort((a, b) => {
      const surnameA = (a.surname || "").toLowerCase();
      const surnameB = (b.surname || "").toLowerCase();
      if (surnameA !== surnameB) return surnameA.localeCompare(surnameB);
      const nameA = (a.name || "").toLowerCase();
      const nameB = (b.name || "").toLowerCase();
      return nameA.localeCompare(nameB);
    });
</script>

<!-- The rest of your HTML stays the same, including the table -->
<div class="header-container header">
  <h2>Students</h2>
</div>
<div class="student-page">
  {#if pdfError}
    <div class="pdf-error-banner"><strong>PDF Error:</strong> {pdfError}</div>
  {/if}

  <div class="actions-wrapper">
    <div class="actions">
      <button class="btn primary" on:click={() => goTo("AddStudent")}>
        <FontAwesomeIcon icon={faPlus} /> Add Student
      </button>
      
      <button
        class="btn pdf"
        on:click={handleDownloadPDF}
        disabled={generatingPDF || students.length === 0}
      >
        <FontAwesomeIcon icon={faFilePdf} />
        {generatingPDF ? "Generating..." : "Download List PDF"}
      </button>

      <button class="btn secondary" on:click={() => goTo("DeactivatedStudents")}>
        <FontAwesomeIcon icon={faEye} /> View Deactivated
      </button>
      
    </div>
  </div>

  {#if message}
    <div class="message success">{message}</div>
  {/if}

  {#if !loading && students.length > 0}
    <div class="search-wrapper">
      <input
        type="text"
        class="search-input"
        placeholder="Search by student number, name, surname, or email..."
        bind:value={searchQuery}
      />
    </div>
  {/if}

  {#if loading}
    <p class="loading">Loading students…</p>
  {:else if students.length === 0}
    <p class="empty">No students found.</p>
  {:else}
    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>Surname</th>
            <th>First Name</th>
            <th>Student No</th>
            <th>Email</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {#each filteredStudents as student (student.id)}
            <tr>
              <td>{student.surname || "—"}</td>
              <td>{student.name || "—"}</td>
              <td>{student.student_number || "—"}</td>
              <td>{student.email || "—"}</td>
              <td class="actions">
                <button class="action view" title="View" on:click={() => handleView(student)}>
                  <FontAwesomeIcon icon={faEye} /> View
                </button>
                <button class="action edit" title="Edit" on:click={() => handleEdit(student)}>
                  <FontAwesomeIcon icon={faEdit} /> Edit
                </button>
                <button
                  class="action delete"
                  title="Deactivate"
                  on:click={() => handleDeactivate(student)}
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
  .student-page {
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

  .pdf-error-banner {
    background: #fee2e2;
    border-left: 4px solid #dc2626;
    color: #991b1b;
    padding: 1rem 1.5rem;
    margin-bottom: 1.5rem;
    border-radius: 6px;
    font-size: 0.95rem;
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

  .btn.pdf {
    background: #dc2626;
    color: white;
  }
  .btn.pdf:hover:not(:disabled) {
    background: #b91c1c;
  }
  .btn.pdf:disabled {
    background: #9ca3af;
    cursor: not-allowed;
  }

  .message.success {
    background: #ecfdf5;
    color: #065f46;
    padding: 0.8rem 1.2rem;
    border-radius: 6px;
    margin-bottom: 1.25rem;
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
    color: #d97706;
  }
  .action.delete {
    color: #dc2626;
  }

  .action.view:hover {
    background: #dbeafe;
  }
  .action.edit:hover {
    background: #fef3c7;
  }
  .action.delete:hover {
    background: #fee2e2;
  }
</style>