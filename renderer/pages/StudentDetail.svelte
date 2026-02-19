<script>
  import { onMount } from "svelte";
  import { faArrowLeft, faEdit } from "@fortawesome/free-solid-svg-icons";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";

  export let studentId;
  export let goTo;

  let student = null;
  let loading = true;
  let error = "";

  onMount(async () => {
    try {
      student = await window.api.getStudentById(studentId);
      if (!student) {
        error = "Student not found";
      }
    } catch (e) {
      console.error("Failed to load student:", e);
      error = "Failed to load student";
    } finally {
      loading = false;
    }
  });

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const display = (value) => value || "—";
</script>

<div class="detail-page">
  <div class="top-bar">
    <button class="btn secondary" on:click={() => goTo("Students")}>
      <FontAwesomeIcon icon={faArrowLeft} /> Back
    </button>
    {#if student}
      <button
        class="btn primary"
        on:click={() => goTo("EditStudent", { id: student.id })}
      >
        <FontAwesomeIcon icon={faEdit} /> Edit Student
      </button>
    {/if}
  </div>

  {#if loading}
    <p class="state-msg">Loading student details…</p>
  {:else if error}
    <p class="state-msg error">{error}</p>
  {:else if student}
    <div class="page-header">
      <h1>{student.surname}, {student.name}</h1>
      <p class="student-number">Student No: {student.student_number}</p>
    </div>

    <!-- ══ LEARNER INFORMATION ══ -->
    <section class="detail-section">
      <h2>Learner Information</h2>
      <div class="detail-grid">
        <div class="detail-item">
          <span class="label">Registration Date</span>
          <span class="value">{formatDate(student.registration_date)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Attendance Category</span>
          <span class="value">{display(student.attendance_category)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Title</span>
          <span class="value">{display(student.title)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Surname</span>
          <span class="value">{display(student.surname)}</span>
        </div>

        <div class="detail-item">
          <span class="label">First Name(s)</span>
          <span class="value">{display(student.name)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Initials</span>
          <span class="value">{display(student.initials)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Gender</span>
          <span class="value">
            {student.gender === "M"
              ? "Male"
              : student.gender === "F"
                ? "Female"
                : student.gender === "O"
                  ? "Other"
                  : "—"}
          </span>
        </div>

        <div class="detail-item">
          <span class="label">Date of Birth</span>
          <span class="value">{formatDate(student.dob)}</span>
        </div>

        <div class="detail-item">
          <span class="label">ID / Passport No.</span>
          <span class="value">{display(student.id_passport)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Nationality</span>
          <span class="value">{display(student.nationality)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Home Language</span>
          <span class="value">{display(student.home_language)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Race</span>
          <span class="value">{display(student.race)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Previous Grade</span>
          <span class="value">{display(student.previous_grade)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Previous School / College</span>
          <span class="value">{display(student.previous_school)}</span>
        </div>

        <div class="detail-item full-width">
          <span class="label">Highest Qualification</span>
          <span class="value">{display(student.highest_qualification)}</span>
        </div>
      </div>
    </section>

    <!-- ══ ADDRESS & CONTACT ══ -->
    <section class="detail-section">
      <h2>Address & Contact</h2>
      <div class="detail-grid">
        <div class="detail-item">
          <span class="label">Street Number</span>
          <span class="value">{display(student.street_number)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Street Name</span>
          <span class="value">{display(student.street_name)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Town</span>
          <span class="value">{display(student.town)}</span>
        </div>

        <div class="detail-item">
          <span class="label">City</span>
          <span class="value">{display(student.city)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Province</span>
          <span class="value">{display(student.province)}</span>
        </div>

        <div class="detail-item full-width">
          <span class="label">Postal Address</span>
          <span class="value">{display(student.postal_address)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Telephone (Home)</span>
          <span class="value">{display(student.telephone)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Cell</span>
          <span class="value">{display(student.cell)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Email Address</span>
          <span class="value">{display(student.email)}</span>
        </div>
      </div>
    </section>

    <!-- ══ NEXT OF KIN ══ -->
    <section class="detail-section">
      <h2>Next of Kin</h2>
      <div class="detail-grid">
        <div class="detail-item">
          <span class="label">Name</span>
          <span class="value">{display(student.next_of_kin_name)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Relation</span>
          <span class="value">{display(student.next_of_kin_relation)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Contact</span>
          <span class="value">{display(student.next_of_kin_contact)}</span>
        </div>
      </div>
    </section>

    <!-- ══ PARTY RESPONSIBLE ══ -->
    <section class="detail-section">
      <h2>Party Responsible for Fees</h2>
      <div class="detail-grid">
        <div class="detail-item full-width">
          <span class="label">Responsible Party</span>
          <span class="value">{display(student.party_responsible)}</span>
        </div>
      </div>
    </section>

    <!-- ══ MOTHER DETAILS ══ -->
    <section class="detail-section">
      <h2>Mother Details</h2>
      <div class="detail-grid">
        <div class="detail-item">
          <span class="label">First Name</span>
          <span class="value">{display(student.mother_first_name)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Surname</span>
          <span class="value">{display(student.mother_surname)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Email</span>
          <span class="value">{display(student.mother_email)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Phone</span>
          <span class="value">{display(student.mother_phone)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Alt Phone</span>
          <span class="value">{display(student.mother_alt_phone)}</span>
        </div>
      </div>
    </section>

    <!-- ══ FATHER DETAILS ══ -->
    <section class="detail-section">
      <h2>Father Details</h2>
      <div class="detail-grid">
        <div class="detail-item">
          <span class="label">First Name</span>
          <span class="value">{display(student.father_first_name)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Surname</span>
          <span class="value">{display(student.father_surname)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Email</span>
          <span class="value">{display(student.father_email)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Phone</span>
          <span class="value">{display(student.father_phone)}</span>
        </div>

        <div class="detail-item">
          <span class="label">Alt Phone</span>
          <span class="value">{display(student.father_alt_phone)}</span>
        </div>
      </div>
    </section>
  {/if}
</div>

<style>
  :root {
    --primary: #f97316;
    --primary-dark: #c2410c;
    --border: #e2e8f0;
    --muted: #64748b;
  }

  .detail-page {
    padding: 2rem 1rem;
    max-width: 1100px;
    margin: 0 auto;
  }

  .top-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
  }

  .page-header {
    background: white;
    padding: 2rem 2.5rem;
    margin-bottom: 1.5rem;
    border-radius: 12px;
    border: 1px solid var(--border);
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  }

  .page-header h1 {
    margin: 0 0 0.5rem 0;
    font-size: 1.75rem;
    font-weight: 700;
    color: #111827;
    font-family: system-ui, sans-serif;
  }

  .student-number {
    margin: 0;
    font-size: 1rem;
    color: var(--muted);
    font-weight: 500;
  }

  .detail-section {
    background: #ffffff;
    padding: 2rem 2.5rem;
    border-radius: 12px;
    margin-bottom: 1.5rem;
    border: 1px solid var(--border);
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  }

  h2 {
    margin: 0 0 1.75rem 0;
    font-size: 1.15rem;
    font-weight: 600;
    color: #1f2937;
    padding-left: 0.5rem;
    border-left: 3px solid var(--primary);
    font-family: system-ui, sans-serif;
  }

  .detail-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
  }

  .detail-item {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    flex: 1 1 45%;
  }

  .detail-item.full-width {
    flex: 1 1 100%;
  }

  .label {
    font-family: system-ui, sans-serif;
    font-weight: 600;
    font-size: 0.85rem;
    color: var(--muted);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .value {
    font-family: system-ui, sans-serif;
    font-size: 1rem;
    color: #111827;
    font-weight: 500;
    padding: 0.5rem 0;
  }

  .state-msg {
    text-align: center;
    padding: 3rem;
    color: #6b7280;
    font-size: 1rem;
  }

  .state-msg.error {
    color: #dc2626;
    font-weight: 600;
  }

  .btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 18px;
    border: none;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
    font-size: 0.95rem;
    transition: all 0.2s;
  }

  .btn.primary {
    background: var(--primary);
    color: white;
  }

  .btn.primary:hover {
    background: var(--primary-dark);
  }

  .btn.secondary {
    background: transparent;
    color: #111827;
    border: 1px solid var(--border);
  }

  .btn.secondary:hover {
    background: #f3f4f6;
  }

  @media (max-width: 720px) {
    .detail-grid {
      flex-direction: column;
    }

    .detail-section {
      padding: 1.5rem;
    }

    .page-header {
      padding: 1.5rem;
    }

    .top-bar {
      flex-direction: column;
      gap: 0.75rem;
      align-items: stretch;
    }
  }
</style>
