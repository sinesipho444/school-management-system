<script>
  import { onMount } from "svelte";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";
  import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";

  export let studentId;
  export let goTo;

  let student = null;
  let loading = true;
  let error = "";

  // helper to safely show values
  const show = (v) => (v === null || v === undefined || v === "" ? "—" : v);

  onMount(async () => {
    try {
      console.log("📌 StudentDetail mounted with ID:", studentId);

      if (!studentId) {
        error = "Invalid student ID";
        loading = false;
        return;
      }

      // call the IPC handler
      const result = await window.api.getStudentById(studentId);

      if (!result) {
        error = "Student not found";
      } else {
        // normalize keys (ensure frontend can use camelCase if needed)
        student = {
          ...result,
          student_number: result.student_number || "—",
          name: result.name || "—",
          surname: result.surname || "—",
          initials: result.initials || "—",
          gender: result.gender || "—",
          dob: result.dob || "—",
          year: result.year || "—",
          race: result.race || "—",
          nationality: result.nationality || "—",
          highest_qualification: result.highest_qualification || "—",
          email: result.email || "—",
          telephone: result.telephone || "—",
          cell: result.cell || "—",
          street_number: result.street_number || "",
          street_name: result.street_name || "",
          town: result.town || "",
          city: result.city || "",
          province: result.province || "",
          next_of_kin_name: result.next_of_kin_name || "—",
          next_of_kin_relation: result.next_of_kin_relation || "—",
          next_of_kin_contact: result.next_of_kin_contact || "—",
          mother_first_name: result.mother_first_name || "—",
          mother_surname: result.mother_surname || "—",
          mother_phone: result.mother_phone || "—",
          father_first_name: result.father_first_name || "—",
          father_surname: result.father_surname || "—",
          father_phone: result.father_phone || "—",
        };
      }
    } catch (e) {
      console.error("❌ Failed to load student:", e);
      error = "Failed to load student";
    } finally {
      loading = false;
    }
  });
</script>

<div class="detail-page">
  <button class="back-btn" on:click={() => goTo("Students")}>
    <FontAwesomeIcon icon={faArrowLeft} />
    Back
  </button>

  {#if loading}
    <p class="state-text">Loading…</p>
  {:else if error}
    <p class="state-text error">{error}</p>
  {:else if student}
    <!-- STUDENT DETAILS -->
    <div class="table-section">
      <h3>Student Details</h3>
      <table>
        <tr
          ><td class="label">Student No</td><td
            >{show(student.student_number)}</td
          ></tr
        >
        <tr
          ><td class="label">Name</td><td
            >{show(student.name)} {show(student.surname)}</td
          ></tr
        >
        <tr><td class="label">Initials</td><td>{show(student.initials)}</td></tr
        >
        <tr><td class="label">Gender</td><td>{show(student.gender)}</td></tr>
        <tr><td class="label">DOB</td><td>{show(student.dob)}</td></tr>
        <tr><td class="label">Year</td><td>{show(student.year)}</td></tr>
        <tr><td class="label">Race</td><td>{show(student.race)}</td></tr>
        <tr
          ><td class="label">Nationality</td><td>{show(student.nationality)}</td
          ></tr
        >
        <tr
          ><td class="label">Qualification</td><td
            >{show(student.highest_qualification)}</td
          ></tr
        >
      </table>
    </div>

    <!-- CONTACT -->
    <div class="table-section">
      <h3>Contact</h3>
      <table>
        <tr><td class="label">Email</td><td>{show(student.email)}</td></tr>
        <tr
          ><td class="label">Telephone</td><td>{show(student.telephone)}</td
          ></tr
        >
        <tr><td class="label">Cell</td><td>{show(student.cell)}</td></tr>
      </table>
    </div>

    <!-- ADDRESS -->
    <div class="table-section">
      <h3>Address</h3>
      <table>
        <tr>
          <td class="label">Address</td>
          <td>
            {show(student.street_number)}
            {show(student.street_name)}<br />
            {show(student.town)}, {show(student.city)}<br />
            {show(student.province)}
          </td>
        </tr>
      </table>
    </div>

    <!-- NEXT OF KIN -->
    <div class="table-section">
      <h3>Next of Kin</h3>
      <table>
        <tr
          ><td class="label">Name</td><td>{show(student.next_of_kin_name)}</td
          ></tr
        >
        <tr
          ><td class="label">Relation</td><td
            >{show(student.next_of_kin_relation)}</td
          ></tr
        >
        <tr
          ><td class="label">Contact</td><td
            >{show(student.next_of_kin_contact)}</td
          ></tr
        >
      </table>
    </div>

    <!-- PARENTS -->
    <div class="table-section">
      <h3>Parents</h3>
      <table>
        <tr>
          <td class="label">Mother</td>
          <td
            >{show(student.mother_first_name)}
            {show(student.mother_surname)}<br />{show(student.mother_phone)}</td
          >
        </tr>
        <tr>
          <td class="label">Father</td>
          <td
            >{show(student.father_first_name)}
            {show(student.father_surname)}<br />{show(student.father_phone)}</td
          >
        </tr>
      </table>
    </div>
  {:else}
    <p class="state-text error">Student not found</p>
  {/if}
</div>

<style>
  .detail-page {
    padding: 2rem;
    max-width: 900px;
    margin: auto;
    font-family: "Segoe UI", sans-serif;
    color: #111827;
    background: transparent;
    min-height: 100vh;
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
    transition:
      background 0.2s,
      box-shadow 0.2s;
  }

  .back-btn:hover {
    background: #ffffff;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  }

  .table-section {
    background: #fff !important;
    padding: 1.5rem 2rem;
    border-radius: 12px;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
    margin-bottom: 2rem;
  }

  .table-section h3 {
    font-size: 1.35rem;
    margin-bottom: 1rem;
    border-left: 4px solid #331b67;
    padding-left: 0.5rem;
    color: #1f2937;
    font-family: sans-serif;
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
    width: 150px;
    font-family: sans-serif;
  }

  .state-text {
    text-align: center;
    padding: 2rem;
    color: #6b7280;
    font-family: sans-serif;
  }

  .state-text.error {
    color: #dc2626;
    font-weight: 600;
    font-family: sans-serif;
  }
</style>
