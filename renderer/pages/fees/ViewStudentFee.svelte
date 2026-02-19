<script>
  import { onMount } from "svelte";
  import { FontAwesomeIcon } from "@fortawesome/svelte-fontawesome";
  import {
    faArrowLeft,
    faSave,
    faTrash,
    faFilePdf,
    faDownload,
    faChevronLeft,
    faChevronRight,
  } from "@fortawesome/free-solid-svg-icons";

  export let studentUuid;
  export let courseId;
  export let goTo;

  let totalFee = 0;
  let totalPaid = 0;
  let remaining = 0;

  let data = null;
  let loading = true;
  let error = "";

  // Payment form state
  let feeType = "";
  let amount = "";
  let reference = "";
  let saving = false;
  let saveError = "";
  let saveSuccess = false;

  // PDF generation state
  let generatingPDF = false;
  let pdfError = "";

  // Delete confirmation modal state
  let showDeleteModal = false;
  let paymentToDelete = null;
  let deleteConfirmText = "";
  let deleting = false;
  let deleteError = "";

  // Pagination state for payment history
  let currentPage = 1;
  let itemsPerPage = 10;

  const feeTypes = ["Registration Fee", "Administration Fee", "Monthly Fee"];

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

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    try {
      const date = new Date(dateStr);
      const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];
      return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
    } catch {
      return dateStr;
    }
  };

  async function loadData() {
    loading = true;
    error = "";
    try {
      data = await window.api.getStudentFeeDetails({ studentUuid, courseId });
      // Reset to page 1 whenever data reloads
      currentPage = 1;
    } catch (e) {
      console.error("Failed to load fee details:", e);
      error = "Failed to load fee details";
    } finally {
      loading = false;
    }
  }

  async function handleSavePayment() {
    saveError = "";
    saveSuccess = false;

    if (!feeType || !amount || !reference) {
      saveError = "Please fill in all fields";
      return;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      saveError = "Please enter a valid amount";
      return;
    }

    saving = true;

    try {
      await window.api.recordFeePayment({
        studentUuid,
        courseId: Number(courseId),
        feeType: feeType,
        amount: numAmount,
        reference: reference.trim(),
      });

      saveSuccess = true;
      feeType = "";
      amount = "";
      reference = "";

      await loadData();

      setTimeout(() => {
        saveSuccess = false;
      }, 3000);
    } catch (e) {
      console.error("Failed to save payment:", e);
      saveError = e.message || "Failed to save payment";
    } finally {
      saving = false;
    }
  }

  async function handleDownloadPDF() {
    generatingPDF = true;
    pdfError = "";

    try {
      const result = await window.api.generateFeePDF({ studentUuid, courseId });

      if (result && result.path) {
        await window.api.openPDF(result.path);
      } else {
        throw new Error("PDF generation failed");
      }
    } catch (e) {
      console.error("Failed to generate PDF:", e);
      pdfError = e.message || "Failed to generate PDF. Please try again.";

      setTimeout(() => {
        pdfError = "";
      }, 5000);
    } finally {
      generatingPDF = false;
    }
  }

  function openDeleteModal(payment) {
    paymentToDelete = payment;
    deleteConfirmText = "";
    deleteError = "";
    showDeleteModal = true;
  }

  function closeDeleteModal() {
    showDeleteModal = false;
    paymentToDelete = null;
    deleteConfirmText = "";
    deleteError = "";
  }

  async function confirmDelete() {
    if (deleteConfirmText.trim().toUpperCase() !== "DELETE") {
      deleteError = "Please type DELETE to confirm";
      return;
    }

    deleting = true;
    deleteError = "";

    try {
      await window.api.deleteFeePayment(paymentToDelete.id);
      await loadData();
      closeDeleteModal();
    } catch (e) {
      console.error("Failed to delete payment:", e);
      deleteError = e.message || "Failed to delete payment";
    } finally {
      deleting = false;
    }
  }

  onMount(loadData);

  $: if (data) {
    totalFee = calculateTotalFee(
      data.studentData.monthly_fee,
      data.studentData.start_date,
      data.studentData.end_date,
    );

    totalPaid = data.payments
      .filter((p) => p.fee_type === "Monthly Fee")
      .reduce((sum, p) => sum + p.amount, 0);
    remaining = totalFee - totalPaid;
  }

  // Pagination calculations for payment history
  $: payments = data ? data.payments : [];
  $: totalPages = Math.ceil(payments.length / itemsPerPage);
  $: startIndex = (currentPage - 1) * itemsPerPage;
  $: endIndex = startIndex + itemsPerPage;
  $: paginatedPayments = payments.slice(startIndex, endIndex);
  $: showingStart = payments.length === 0 ? 0 : startIndex + 1;
  $: showingEnd = Math.min(endIndex, payments.length);

  function goToPage(page) {
    if (page >= 1 && page <= totalPages) {
      currentPage = page;
    }
  }

  function previousPage() {
    if (currentPage > 1) currentPage--;
  }

  function nextPage() {
    if (currentPage < totalPages) currentPage++;
  }
</script>

<div class="fee-detail-page">
  <div class="top-actions">
    <button
      class="back-btn"
      on:click={() => goTo("StudentCourseFees", { courseId })}
    >
      <FontAwesomeIcon icon={faArrowLeft} />
      Back
    </button>

    {#if data}
      <button
        class="pdf-btn"
        on:click={handleDownloadPDF}
        disabled={generatingPDF}
      >
        <FontAwesomeIcon icon={generatingPDF ? faDownload : faFilePdf} />
        {generatingPDF ? "Generating PDF..." : "Download Statement"}
      </button>
    {/if}
  </div>

  {#if pdfError}
    <div class="pdf-error-banner">
      <strong>PDF Error:</strong>
      {pdfError}
    </div>
  {/if}

  {#if loading}
    <p class="state-text">Loading...</p>
  {:else if error}
    <p class="state-text error">{error}</p>
  {:else if data}
    <div class="student-header">
      <h2>{data.studentData.surname}, {data.studentData.name}</h2>
      <div class="header-info">
        <span>{data.studentData.student_number}</span>
        <span>•</span>
        <span>{data.studentData.course_name}</span>
      </div>
    </div>

    <div class="content-grid">
      <!-- LEFT COLUMN: Fee Summary & Payment History -->
      <div class="left-column">
        <!-- Fee Summary Boxes -->
        <div class="summary-boxes">
          <div class="summary-box total">
            <div class="box-label">Total Monthly Fee</div>
            <div class="box-value">R {totalFee.toFixed(2)}</div>
          </div>
          <div class="summary-box paid">
            <div class="box-label">Monthly Paid</div>
            <div class="box-value">R {totalPaid.toFixed(2)}</div>
          </div>
          <div class="summary-box remaining" class:overdue={remaining > 0}>
            <div class="box-label">Monthly Remaining</div>
            <div class="box-value">R {remaining.toFixed(2)}</div>
          </div>
        </div>

        <!-- Payment History Table -->
        <div class="table-card">
          <h3>Payment History</h3>
          {#if payments.length === 0}
            <p class="empty-text">No payments recorded yet</p>
          {:else}
            <table class="payments-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Fee Type</th>
                  <th>Reference</th>
                  <th class="col-amount">Amount</th>
                  <th class="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {#each paginatedPayments as payment}
                  <tr>
                    <td>{formatDate(payment.payment_date)}</td>
                    <td
                      ><span class="fee-type-badge">{payment.fee_type}</span
                      ></td
                    >
                    <td class="reference">{payment.reference}</td>
                    <td class="col-amount">R {payment.amount.toFixed(2)}</td>
                    <td class="col-actions">
                      <button
                        class="action delete"
                        title="Delete Payment"
                        on:click={() => openDeleteModal(payment)}
                      >
                        <FontAwesomeIcon icon={faTrash} /> Delete
                      </button>
                    </td>
                  </tr>
                {/each}
              </tbody>
            </table>

            <!-- Pagination Controls - Only show if more than 10 payments -->
            {#if payments.length > 10}
              <div class="pagination-container">
                <div class="pagination-info">
                  Showing {showingStart} to {showingEnd} of {payments.length} payments
                </div>

                <div class="pagination-controls">
                  <button
                    class="page-btn"
                    on:click={previousPage}
                    disabled={currentPage === 1}
                  >
                    <FontAwesomeIcon icon={faChevronLeft} />
                  </button>

                  {#each Array(totalPages) as _, i}
                    {#if totalPages <= 7 || i === 0 || i === totalPages - 1 || (i >= currentPage - 2 && i <= currentPage + 1)}
                      <button
                        class="page-btn"
                        class:active={currentPage === i + 1}
                        on:click={() => goToPage(i + 1)}
                      >
                        {i + 1}
                      </button>
                    {:else if i === currentPage - 3 || i === currentPage + 2}
                      <span class="page-dots">...</span>
                    {/if}
                  {/each}

                  <button
                    class="page-btn"
                    on:click={nextPage}
                    disabled={currentPage === totalPages}
                  >
                    <FontAwesomeIcon icon={faChevronRight} />
                  </button>
                </div>

                <div class="per-page-selector">
                  <label for="itemsPerPage">Per page:</label>
                  <select
                    id="itemsPerPage"
                    bind:value={itemsPerPage}
                    on:change={() => (currentPage = 1)}
                  >
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                </div>
              </div>
            {/if}
          {/if}
        </div>
      </div>

      <!-- RIGHT COLUMN: Record Payment Form -->
      <div class="right-column">
        <div class="form-card">
          <h3>Record Payment</h3>

          <form on:submit|preventDefault={handleSavePayment}>
            <div class="form-group">
              <label for="feeType"
                >Payment Type <span class="required">*</span></label
              >
              <select id="feeType" bind:value={feeType} disabled={saving}>
                <option value="">Select type...</option>
                {#each feeTypes as type}
                  <option value={type}>{type}</option>
                {/each}
              </select>
            </div>

            <div class="form-group">
              <label for="amount"
                >Amount (R) <span class="required">*</span></label
              >
              <input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                bind:value={amount}
                placeholder="0.00"
                disabled={saving}
              />
            </div>

            <div class="form-group">
              <label for="reference"
                >Reference <span class="required">*</span></label
              >
              <input
                id="reference"
                type="text"
                bind:value={reference}
                placeholder="Payment reference or note"
                disabled={saving}
              />
            </div>

            {#if saveError}
              <p class="error-msg">{saveError}</p>
            {/if}

            {#if saveSuccess}
              <p class="success-msg">Payment recorded successfully!</p>
            {/if}

            <button type="submit" class="btn-save" disabled={saving}>
              <FontAwesomeIcon icon={faSave} />
              {saving ? "Saving..." : "Save Payment"}
            </button>
          </form>
        </div>
      </div>
    </div>
  {/if}
</div>

<!-- Delete Confirmation Modal -->
{#if showDeleteModal && paymentToDelete}
  <div
    class="modal-overlay"
    role="dialog"
    aria-modal="true"
    aria-labelledby="modal-title"
    on:click={closeDeleteModal}
    on:keydown={(e) => e.key === "Escape" && closeDeleteModal()}
  >
    <div
      class="modal-content"
      on:click|stopPropagation
      on:keydown|stopPropagation
      role="document"
    >
      <h3 id="modal-title">Delete Payment</h3>

      <div class="modal-body">
        <p class="warning-text">
          <strong>Warning:</strong> This action cannot be undone.
        </p>

        <div class="payment-details">
          <div class="detail-row">
            <span class="detail-label">Fee Type:</span>
            <span class="detail-value">{paymentToDelete.fee_type}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Amount:</span>
            <span class="detail-value"
              >R {paymentToDelete.amount.toFixed(2)}</span
            >
          </div>
          <div class="detail-row">
            <span class="detail-label">Reference:</span>
            <span class="detail-value">{paymentToDelete.reference}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Date:</span>
            <span class="detail-value"
              >{formatDate(paymentToDelete.payment_date)}</span
            >
          </div>
        </div>

        <div class="confirm-section">
          <label for="confirmDelete">
            Type <strong>DELETE</strong> to confirm:
          </label>
          <input
            id="confirmDelete"
            type="text"
            bind:value={deleteConfirmText}
            placeholder="DELETE"
            disabled={deleting}
            autocomplete="off"
          />
        </div>

        {#if deleteError}
          <p class="error-msg">{deleteError}</p>
        {/if}
      </div>

      <div class="modal-actions">
        <button
          class="btn-cancel"
          on:click={closeDeleteModal}
          disabled={deleting}
        >
          Cancel
        </button>
        <button
          class="btn-confirm-delete"
          on:click={confirmDelete}
          disabled={deleting ||
            deleteConfirmText.trim().toUpperCase() !== "DELETE"}
        >
          {deleting ? "Deleting..." : "Delete Payment"}
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .fee-detail-page {
    max-width: 1400px;
    margin: 0 auto;
    padding-top: 0;
    padding: 2rem;
    font-family: "Segoe UI", sans-serif;
  }

  .top-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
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
    color: #111827;
  }

  .back-btn:hover {
    background: #ffffff;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  }

  .pdf-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    background: #dc2626;
    color: white;
    border: none;
    font-size: 0.95rem;
    font-weight: 600;
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: 0 2px 8px rgba(220, 38, 38, 0.3);
  }

  .pdf-btn:hover:not(:disabled) {
    background: #b91c1c;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(220, 38, 38, 0.4);
  }

  .pdf-btn:disabled {
    background: #9ca3af;
    cursor: not-allowed;
    box-shadow: none;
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

  .student-header {
    margin-bottom: 2rem;
  }

  .student-header h2 {
    font-size: 1.75rem;
    color: #111827;
    margin-bottom: 0.5rem;
  }

  .header-info {
    color: #6b7280;
    font-size: 0.95rem;
    display: flex;
    gap: 0.75rem;
    align-items: center;
  }

  .content-grid {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 1.5rem;
  }

  @media (max-width: 1024px) {
    .content-grid {
      grid-template-columns: 1fr;
    }
  }

  /* LEFT COLUMN */
  .left-column {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .summary-boxes {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
  }

  @media (max-width: 768px) {
    .summary-boxes {
      grid-template-columns: 1fr;
    }
  }

  .summary-box {
    background: #fff;
    padding: 1.5rem;
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
    border-left: 4px solid;
  }

  .summary-box.total {
    border-left-color: #3b82f6;
  }

  .summary-box.paid {
    border-left-color: #16a34a;
  }

  .summary-box.remaining {
    border-left-color: #eab308;
  }

  .summary-box.remaining.overdue {
    border-left-color: #dc2626;
  }

  .box-label {
    font-size: 0.85rem;
    color: #6b7280;
    font-weight: 500;
    margin-bottom: 0.5rem;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .box-value {
    font-size: 1.75rem;
    font-weight: 700;
    color: #111827;
  }

  .table-card {
    background: #fff;
    padding: 1.5rem 2rem;
    border-radius: 12px;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
  }

  .table-card h3 {
    font-size: 1.25rem;
    margin-bottom: 1rem;
    color: #111827;
    border-left: 4px solid #ea580c;
    padding-left: 0.5rem;
  }

  .empty-text {
    color: #6b7280;
    font-size: 0.95rem;
    padding: 1rem 0;
    text-align: center;
  }

  .payments-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.92rem;
  }

  .payments-table thead th {
    background: #f9fafb;
    font-weight: 600;
    color: #374151;
    padding: 0.75rem 1rem;
    text-align: left;
    border-bottom: 2px solid #e5e7eb;
  }

  .payments-table tbody td {
    padding: 0.75rem 1rem;
    border-bottom: 1px solid #f3f4f6;
    color: #374151;
  }

  .payments-table tbody tr:last-child td {
    border-bottom: none;
  }

  .payments-table tbody tr:hover {
    background: #f9fafb;
  }

  .fee-type-badge {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    background: #dbeafe;
    color: #1e40af;
    border-radius: 12px;
    font-size: 0.85rem;
    font-weight: 500;
  }

  .reference {
    font-family: monospace;
    color: #6b7280;
  }

  .col-amount {
    text-align: right;
    font-weight: 600;
  }

  .col-actions {
    text-align: center;
    width: 120px;
  }

  .action {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.4rem 0.8rem;
    border: none;
    border-radius: 6px;
    font-size: 0.85rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    font-family: "Segoe UI", sans-serif;
  }

  .action.delete {
    background: #fee2e2;
    color: #dc2626;
  }

  .action.delete:hover {
    background: #fecaca;
    transform: translateY(-1px);
  }

  /* Pagination Styles */
  .pagination-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 0 0 0;
    border-top: 1px solid #f3f4f6;
    margin-top: 0.5rem;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .pagination-info {
    color: #6b7280;
    font-size: 0.88rem;
  }

  .pagination-controls {
    display: flex;
    gap: 0.4rem;
    align-items: center;
  }

  .page-btn {
    padding: 0.4rem 0.65rem;
    border: 1px solid #d1d5db;
    background: white;
    color: #374151;
    border-radius: 6px;
    cursor: pointer;
    font-size: 0.85rem;
    min-width: 32px;
    transition: all 0.2s;
  }

  .page-btn:hover:not(:disabled) {
    background: #f3f4f6;
    border-color: #9ca3af;
  }

  .page-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .page-btn.active {
    background: #ea580c;
    color: white;
    border-color: #ea580c;
  }

  .page-dots {
    padding: 0 0.2rem;
    color: #9ca3af;
    font-size: 0.85rem;
  }

  .per-page-selector {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }

  .per-page-selector label {
    font-size: 0.88rem;
    color: #6b7280;
  }

  .per-page-selector select {
    padding: 0.35rem 0.5rem;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    font-size: 0.88rem;
    cursor: pointer;
    background: white;
  }

  .per-page-selector select:focus {
    outline: none;
    border-color: #ea580c;
  }

  @media (max-width: 768px) {
    .pagination-container {
      flex-direction: column;
      align-items: stretch;
    }

    .pagination-controls {
      justify-content: center;
    }

    .pagination-info,
    .per-page-selector {
      text-align: center;
      justify-content: center;
    }
  }

  /* Modal Styles */
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    animation: fadeIn 0.2s;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  .modal-content {
    background: white;
    border-radius: 12px;
    padding: 2rem;
    max-width: 500px;
    width: 90%;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    animation: slideUp 0.3s;
  }

  @keyframes slideUp {
    from {
      transform: translateY(20px);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }

  .modal-content h3 {
    font-size: 1.5rem;
    color: #111827;
    margin-bottom: 1.5rem;
    font-family: "Segoe UI", sans-serif;
  }

  .modal-body {
    margin-bottom: 1.5rem;
  }

  .warning-text {
    background: #fef3c7;
    border-left: 4px solid #f59e0b;
    padding: 0.75rem 1rem;
    margin-bottom: 1.5rem;
    border-radius: 6px;
    color: #92400e;
    font-size: 0.9rem;
    font-family: "Segoe UI", sans-serif;
  }

  .payment-details {
    background: #f9fafb;
    padding: 1rem;
    border-radius: 8px;
    margin-bottom: 1.5rem;
  }

  .detail-row {
    display: flex;
    justify-content: space-between;
    padding: 0.5rem 0;
    border-bottom: 1px solid #e5e7eb;
    font-family: "Segoe UI", sans-serif;
  }

  .detail-row:last-child {
    border-bottom: none;
  }

  .detail-label {
    font-weight: 600;
    color: #6b7280;
    font-size: 0.9rem;
  }

  .detail-value {
    color: #111827;
    font-size: 0.9rem;
  }

  .confirm-section {
    margin-top: 1.5rem;
  }

  .confirm-section label {
    display: block;
    font-size: 0.95rem;
    color: #374151;
    margin-bottom: 0.5rem;
    font-family: "Segoe UI", sans-serif;
  }

  .confirm-section input {
    width: 100%;
    padding: 0.75rem;
    border: 2px solid #d1d5db;
    border-radius: 6px;
    font-size: 1rem;
    font-family: monospace;
    transition: border-color 0.2s;
  }

  .confirm-section input:focus {
    outline: none;
    border-color: #dc2626;
  }

  .confirm-section input:disabled {
    background: #f3f4f6;
    cursor: not-allowed;
  }

  .modal-actions {
    display: flex;
    gap: 1rem;
    justify-content: flex-end;
  }

  .btn-cancel {
    padding: 0.75rem 1.5rem;
    background: #f3f4f6;
    color: #374151;
    border: none;
    border-radius: 6px;
    font-size: 0.95rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s;
    font-family: "Segoe UI", sans-serif;
  }

  .btn-cancel:hover:not(:disabled) {
    background: #e5e7eb;
  }

  .btn-cancel:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  .btn-confirm-delete {
    padding: 0.75rem 1.5rem;
    background: #dc2626;
    color: white;
    border: none;
    border-radius: 6px;
    font-size: 0.95rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s;
    font-family: "Segoe UI", sans-serif;
  }

  .btn-confirm-delete:hover:not(:disabled) {
    background: #b91c1c;
  }

  .btn-confirm-delete:disabled {
    background: #9ca3af;
    cursor: not-allowed;
  }

  /* RIGHT COLUMN */
  .right-column {
    position: sticky;
    top: 2rem;
    align-self: start;
  }

  .form-card {
    background: #fff;
    padding: 1.5rem 2rem;
    border-radius: 12px;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
  }

  .form-card h3 {
    font-size: 1.25rem;
    margin-bottom: 1.5rem;
    color: #111827;
    border-left: 4px solid #ea580c;
    padding-left: 0.5rem;
  }

  .form-group {
    margin-bottom: 1.25rem;
  }

  .form-group label {
    display: block;
    font-size: 0.9rem;
    font-weight: 600;
    color: #374151;
    margin-bottom: 0.5rem;
  }

  .required {
    color: #dc2626;
  }

  .form-group input,
  .form-group select {
    width: 100%;
    padding: 0.7rem 0.85rem;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    font-size: 0.95rem;
    color: #111827;
    transition: border-color 0.2s;
    background: #fff;
  }

  .form-group input:focus,
  .form-group select:focus {
    outline: none;
    border-color: #ea580c;
  }

  .form-group input:disabled,
  .form-group select:disabled {
    background: #f3f4f6;
    color: #9ca3af;
    cursor: not-allowed;
  }

  .form-group select {
    cursor: pointer;
  }

  .error-msg {
    color: #dc2626;
    font-size: 0.875rem;
    margin-bottom: 1rem;
    padding: 0.5rem;
    background: #fee2e2;
    border-radius: 4px;
  }

  .success-msg {
    color: #16a34a;
    font-size: 0.875rem;
    margin-bottom: 1rem;
    padding: 0.5rem;
    background: #d1fae5;
    border-radius: 4px;
  }

  .btn-save {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.85rem 1.5rem;
    background: #ea580c;
    color: #fff;
    border: none;
    border-radius: 6px;
    font-size: 0.95rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s;
  }

  .btn-save:hover:not(:disabled) {
    background: #c2410c;
  }

  .btn-save:disabled {
    background: #9ca3af;
    cursor: not-allowed;
  }

  .state-text {
    text-align: center;
    padding: 3rem;
    color: #6b7280;
    font-size: 1rem;
  }

  .state-text.error {
    color: #dc2626;
    font-weight: 600;
  }
</style>
