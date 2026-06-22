package satusehat

import "fmt"

// Syncer orchestrates multi-resource sync for common clinical workflows.
// Each method chains the required resource syncs for a given event.
type Syncer struct {
	Patient      *PatientService
	Practitioner *PractitionerService
	Encounter    *EncounterService
	Observation  *ObservationService
	Condition    *ConditionService
	Procedure    *ProcedureService
	ServiceReq   *ServiceRequestService
	Specimen     *SpecimenService
	DiagReport   *DiagnosticReportService
	MedRequest   *MedicationRequestService
	MedDispense  *MedicationDispenseService
	CarePlan     *CarePlanService
	ImagingStudy *ImagingStudyService
}

func NewSyncer(client *SatuSehatHTTPClient, log *SyncLogWriter) *Syncer {
	return &Syncer{
		Patient:      NewPatientService(client, log),
		Practitioner: NewPractitionerService(client, log),
		Encounter:    NewEncounterService(client, log),
		Observation:  NewObservationService(client, log),
		Condition:    NewConditionService(client, log),
		Procedure:    NewProcedureService(client, log),
		ServiceReq:   NewServiceRequestService(client, log),
		Specimen:     NewSpecimenService(client, log),
		DiagReport:   NewDiagnosticReportService(client, log),
		MedRequest:   NewMedicationRequestService(client, log),
		MedDispense:  NewMedicationDispenseService(client, log),
		CarePlan:     NewCarePlanService(client, log),
		ImagingStudy: NewImagingStudyService(client, log),
	}
}

// SyncResultGroup holds results from a multi-resource sync operation.
type SyncResultGroup struct {
	Success    bool
	Resource   string
	FHIRID     string
	Err        string
}

// ─── Clinical Workflow Syncs ────────────────────────────────────────

// SyncPatientRegistration syncs Patient + Encounter (RJ) for a new registration.
func (s *Syncer) SyncPatientRegistration(nik, nama, tglLahir, jk, noRM string, practitionerFHIRID string, poli, tglDaftar, jamDaftar string) []SyncResultGroup {
	var results []SyncResultGroup

	// 1. Find or create Patient
	patientFHIRID, err := s.Patient.GetByNIK(nik)
	if err != nil {
		results = append(results, SyncResultGroup{Resource: "Patient.Search", Err: err.Error()})
		return results
	}
	if patientFHIRID == "" {
		patientFHIRID, err = s.Patient.Create(PatientInput{
			NIK: nik, Nama: nama, TglLahir: tglLahir, JenisKelamin: jk, NoRM: noRM,
		})
		if err != nil {
			results = append(results, SyncResultGroup{Resource: "Patient.Create", Err: err.Error()})
			return results
		}
	}
	results = append(results, SyncResultGroup{Success: true, Resource: "Patient", FHIRID: patientFHIRID})

	// 2. Create Encounter (RJ)
	encResult, err := s.Encounter.CreateRJ(EncounterInput{
		PatientFHIRID:     patientFHIRID,
		PractitionerFHIRID: practitionerFHIRID,
		OrgID:             s.Encounter.client.OrgID(),
		Poli:              poli,
		TglDaftar:         tglDaftar,
		JamDaftar:         jamDaftar,
	})
	if err != nil {
		results = append(results, SyncResultGroup{Resource: "Encounter.Create", Err: err.Error()})
		return results
	}
	results = append(results, SyncResultGroup{
		Success: encResult.Success, Resource: "Encounter", FHIRID: encResult.FHIRID,
		Err: encResult.Response,
	})
	return results
}

// SyncDiagnosis syncs Condition + Procedure for a diagnosis entry.
func (s *Syncer) SyncDiagnosis(patientFHIRID, encounterFHIRID, icd10Code, diagnosisText, icd9Code, tindakanText string) []SyncResultGroup {
	var results []SyncResultGroup

	condResult, err := s.Condition.Create(ConditionInput{
		PatientFHIRID:   patientFHIRID,
		EncounterFHIRID: encounterFHIRID,
		ICD10Code:       icd10Code,
		DiagnosisText:   diagnosisText,
	})
	if err != nil {
		results = append(results, SyncResultGroup{Resource: "Condition.Create", Err: err.Error()})
	} else {
		results = append(results, SyncResultGroup{Success: condResult.Success, Resource: "Condition", FHIRID: condResult.FHIRID, Err: condResult.Response})
	}

	if icd9Code != "" {
		procResult, err := s.Procedure.Create(ProcedureInput{
			PatientFHIRID:   patientFHIRID,
			EncounterFHIRID: encounterFHIRID,
			ICD9CMCode:      icd9Code,
			TindakanText:    tindakanText,
		})
		if err != nil {
			results = append(results, SyncResultGroup{Resource: "Procedure.Create", Err: err.Error()})
		} else {
			results = append(results, SyncResultGroup{Success: procResult.Success, Resource: "Procedure", FHIRID: procResult.FHIRID, Err: procResult.Response})
		}
	}
	return results
}

// SyncVitalSigns syncs multiple vital sign observations.
func (s *Syncer) SyncVitalSigns(patientFHIRID, encounterFHIRID string, vitals map[string]string) []SyncResultGroup {
	obsResults := s.Observation.CreateVitalSigns(patientFHIRID, encounterFHIRID, vitals)
	var results []SyncResultGroup
	for _, r := range obsResults {
		results = append(results, SyncResultGroup{
			Success: r.Success, Resource: "Observation", FHIRID: r.FHIRID, Err: r.Response,
		})
	}
	return results
}

// SyncLabResult syncs ServiceRequest + Specimen + Observation + DiagnosticReport for lab.
func (s *Syncer) SyncLabResult(patientFHIRID, practitionerFHIRID, encounterFHIRID, orderCode, orderName, specimenType, specimenDisplay, resultValue, resultUnit, conclusion string) []SyncResultGroup {
	var results []SyncResultGroup

	srResult, err := s.ServiceReq.Create(ServiceRequestInput{
		PatientFHIRID:     patientFHIRID,
		PractitionerFHIRID: practitionerFHIRID,
		EncounterFHIRID:   encounterFHIRID,
		OrderCode:         orderCode,
		OrderName:         orderName,
		Category:          "laboratory",
	})
	if err != nil {
		results = append(results, SyncResultGroup{Resource: "ServiceRequest", Err: err.Error()})
	} else {
		results = append(results, SyncResultGroup{Success: srResult.Success, Resource: "ServiceRequest", FHIRID: srResult.FHIRID})
	}

	if specimenType != "" {
		specResult, err := s.Specimen.Create(SpecimenInput{
			PatientFHIRID:   patientFHIRID,
			TypeCode:        specimenType,
			TypeDisplay:     specimenDisplay,
		})
		if err != nil {
			results = append(results, SyncResultGroup{Resource: "Specimen", Err: err.Error()})
		} else {
			results = append(results, SyncResultGroup{Success: specResult.Success, Resource: "Specimen", FHIRID: specResult.FHIRID})
		}
	}

	obsResult, err := s.Observation.Create(ObservationInput{
		PatientFHIRID:   patientFHIRID,
		EncounterFHIRID: encounterFHIRID,
		LOINCCode:       orderCode,
		LOINCName:       orderName,
		Value:           resultValue,
		Unit:            resultUnit,
		Category:        "laboratory",
	})
	if err != nil {
		results = append(results, SyncResultGroup{Resource: "Observation", Err: err.Error()})
		return results
	}
	results = append(results, SyncResultGroup{Success: obsResult.Success, Resource: "Observation", FHIRID: obsResult.FHIRID})

	drResult, err := s.DiagReport.Create(DiagnosticReportInput{
		PatientFHIRID:     patientFHIRID,
		EncounterFHIRID:   encounterFHIRID,
		Category:          "LAB",
		Code:              orderCode,
		Display:           orderName,
		Conclusion:        conclusion,
		ResultRefs:        []string{obsResult.FHIRID},
	})
	if err != nil {
		results = append(results, SyncResultGroup{Resource: "DiagnosticReport", Err: err.Error()})
	} else {
		results = append(results, SyncResultGroup{Success: drResult.Success, Resource: "DiagnosticReport", FHIRID: drResult.FHIRID})
	}
	return results
}

// SyncMedication syncs MedicationRequest + MedicationDispense.
func (s *Syncer) SyncMedication(patientFHIRID, practitionerFHIRID, encounterFHIRID, kfaCode, namaObat string) []SyncResultGroup {
	var results []SyncResultGroup

	mrResult, err := s.MedRequest.Create(MedicationRequestInput{
		PatientFHIRID:      patientFHIRID,
		PractitionerFHIRID: practitionerFHIRID,
		EncounterFHIRID:    encounterFHIRID,
		KFACode:            kfaCode,
		NamaObat:           namaObat,
	})
	if err != nil {
		results = append(results, SyncResultGroup{Resource: "MedicationRequest", Err: err.Error()})
		return results
	}
	results = append(results, SyncResultGroup{Success: mrResult.Success, Resource: "MedicationRequest", FHIRID: mrResult.FHIRID})

	mdResult, err := s.MedDispense.Create(MedicationDispenseInput{
		PatientFHIRID:          patientFHIRID,
		PractitionerFHIRID:     practitionerFHIRID,
		MedicationRequestFHIRID: mrResult.FHIRID,
		KFACode:                kfaCode,
		NamaObat:               namaObat,
	})
	if err != nil {
		results = append(results, SyncResultGroup{Resource: "MedicationDispense", Err: err.Error()})
	} else {
		results = append(results, SyncResultGroup{Success: mdResult.Success, Resource: "MedicationDispense", FHIRID: mdResult.FHIRID})
	}
	return results
}

// Helper to format SyncResultGroup for frontend display.
func FormatSyncResults(results []SyncResultGroup) []map[string]interface{} {
	out := make([]map[string]interface{}, len(results))
	for i, r := range results {
		m := map[string]interface{}{
			"resource": r.Resource,
			"success":  r.Success,
		}
		if r.FHIRID != "" {
			m["fhir_id"] = r.FHIRID
		}
		if r.Err != "" {
			m["error"] = r.Err
		}
		out[i] = m
	}
	return out
}

var _ = fmt.Sprintf // keep fmt import available
