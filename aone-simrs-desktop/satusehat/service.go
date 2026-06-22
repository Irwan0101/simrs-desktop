package satusehat

import (
	"encoding/json"
	"fmt"
	"log"
)

// SatuSehat is the high-level integration service.
type SatuSehat struct {
	client *Client
	fhir   *FHIRConfig
}

func New(baseURL, authURL, clientID, clientSecret, orgID string) *SatuSehat {
	return &SatuSehat{
		client: NewClient(baseURL, authURL, clientID, clientSecret, orgID),
		fhir:   NewFHIRConfig(orgID),
	}
}

// ─── 1. PATIENT & ENCOUNTER ────────────────────────────────────────

type SyncResult struct {
	Success bool
	FHIRID  string
	ResourceType string
	Response     string
}

func (s *SatuSehat) SyncPatient(nik, nama, tglLahir, jk string) (*SyncResult, error) {
	resource := s.fhir.BuildPatient(nik, nama, tglLahir, jk)
	resp, err := s.client.Post("/Patient", resource)
	if err != nil {
		return nil, fmt.Errorf("SATUSEHAT Patient POST failed: %w", err)
	}
	result, err := ReadResponse(resp)
	if err != nil {
		return nil, err
	}
	fhirID, _ := result["id"].(string)
	log.Printf("SATUSEHAT Patient synced: %s", fhirID)
	return &SyncResult{
		Success:      resp.StatusCode >= 200 && resp.StatusCode < 300,
		FHIRID:       fhirID,
		ResourceType: "Patient",
		Response:     toJSON(result),
	}, nil
}

func (s *SatuSehat) GetPractitionerByNIK(nik string) (string, error) {
	resp, err := s.client.Get("/Practitioner?identifier=https://fhir.kemkes.go.id/id/nik|" + nik)
	if err != nil {
		return "", err
	}
	result, err := ReadResponse(resp)
	if err != nil {
		return "", err
	}
	entry, ok := result["entry"].([]interface{})
	if !ok || len(entry) == 0 {
		return "", fmt.Errorf("practitioner not found for NIK: %s", nik)
	}
	first, _ := entry[0].(map[string]interface{})
	resource, _ := first["resource"].(map[string]interface{})
	id, _ := resource["id"].(string)
	return id, nil
}

func (s *SatuSehat) SyncEncounter(patientFHIRID, practitionerFHIRID, poli, tglDaftar, jamDaftar string) (*SyncResult, error) {
	resource := s.fhir.BuildEncounter(patientFHIRID, practitionerFHIRID, poli, tglDaftar, jamDaftar)
	resp, err := s.client.Post("/Encounter", resource)
	if err != nil {
		return nil, fmt.Errorf("SATUSEHAT Encounter POST failed: %w", err)
	}
	result, err := ReadResponse(resp)
	if err != nil {
		return nil, err
	}
	fhirID, _ := result["id"].(string)
	log.Printf("SATUSEHAT Encounter synced: %s", fhirID)
	return &SyncResult{
		Success:      resp.StatusCode >= 200 && resp.StatusCode < 300,
		FHIRID:       fhirID,
		ResourceType: "Encounter",
		Response:     toJSON(result),
	}, nil
}

func (s *SatuSehat) SyncEncounterIGD(patientFHIRID, practitionerFHIRID string) (*SyncResult, error) {
	resource := s.fhir.BuildEncounterIGD(patientFHIRID, practitionerFHIRID)
	resp, err := s.client.Post("/Encounter", resource)
	if err != nil {
		return nil, fmt.Errorf("SATUSEHAT IGD Encounter POST failed: %w", err)
	}
	result, err := ReadResponse(resp)
	if err != nil {
		return nil, err
	}
	fhirID, _ := result["id"].(string)
	log.Printf("SATUSEHAT IGD Encounter synced: %s", fhirID)
	return &SyncResult{
		Success:      resp.StatusCode >= 200 && resp.StatusCode < 300,
		FHIRID:       fhirID,
		ResourceType: "Encounter",
		Response:     toJSON(result),
	}, nil
}

// ─── 2. OBSERVATION (Tanda Vital) ──────────────────────────────────

func (s *SatuSehat) SyncObservation(patientFHIRID, encounterFHIRID, loincCode, loincName, value, unit string) (*SyncResult, error) {
	resource := s.fhir.BuildObservation(patientFHIRID, encounterFHIRID, loincCode, loincName, value, unit)
	resp, err := s.client.Post("/Observation", resource)
	if err != nil {
		return nil, fmt.Errorf("SATUSEHAT Observation POST failed: %w", err)
	}
	result, err := ReadResponse(resp)
	if err != nil {
		return nil, err
	}
	fhirID, _ := result["id"].(string)
	return &SyncResult{
		Success:      resp.StatusCode >= 200 && resp.StatusCode < 300,
		FHIRID:       fhirID,
		ResourceType: "Observation",
		Response:     toJSON(result),
	}, nil
}

// SyncVitalSigns sends multiple vital signs observations at once.
func (s *SatuSehat) SyncVitalSigns(patientFHIRID, encounterFHIRID string, vitals map[string]string) []*SyncResult {
	loinc := map[string][2]string{
		"systolic":   {"8480-6", "Systolic Blood Pressure"},
		"diastolic":  {"8462-4", "Diastolic Blood Pressure"},
		"heart_rate": {"8867-4", "Heart Rate"},
		"temperature": {"8310-5", "Body Temperature"},
		"weight":     {"29463-7", "Body Weight"},
		"height":     {"8302-2", "Body Height"},
	}
	var results []*SyncResult
	for key, val := range vitals {
		if val == "" {
			continue
		}
		code, ok := loinc[key]
		if !ok {
			continue
		}
		result, err := s.SyncObservation(patientFHIRID, encounterFHIRID, code[0], code[1], val, getUnit(key))
		if err != nil {
			log.Printf("SATUSEHAT Observation %s failed: %v", key, err)
			results = append(results, &SyncResult{Success: false, ResourceType: "Observation", Response: err.Error()})
			continue
		}
		results = append(results, result)
	}
	return results
}

// ─── 3. CONDITION & PROCEDURE ─────────────────────────────────────

func (s *SatuSehat) SyncCondition(patientFHIRID, encounterFHIRID, icd10Code, diagnosisText string) (*SyncResult, error) {
	resource := s.fhir.BuildCondition(patientFHIRID, encounterFHIRID, icd10Code, diagnosisText)
	resp, err := s.client.Post("/Condition", resource)
	if err != nil {
		return nil, fmt.Errorf("SATUSEHAT Condition POST failed: %w", err)
	}
	result, err := ReadResponse(resp)
	if err != nil {
		return nil, err
	}
	fhirID, _ := result["id"].(string)
	return &SyncResult{
		Success:      resp.StatusCode >= 200 && resp.StatusCode < 300,
		FHIRID:       fhirID,
		ResourceType: "Condition",
		Response:     toJSON(result),
	}, nil
}

func (s *SatuSehat) SyncProcedure(patientFHIRID, encounterFHIRID, icd9Code, tindakanText string) (*SyncResult, error) {
	resource := s.fhir.BuildProcedure(patientFHIRID, encounterFHIRID, icd9Code, tindakanText)
	resp, err := s.client.Post("/Procedure", resource)
	if err != nil {
		return nil, fmt.Errorf("SATUSEHAT Procedure POST failed: %w", err)
	}
	result, err := ReadResponse(resp)
	if err != nil {
		return nil, err
	}
	fhirID, _ := result["id"].(string)
	return &SyncResult{
		Success:      resp.StatusCode >= 200 && resp.StatusCode < 300,
		FHIRID:       fhirID,
		ResourceType: "Procedure",
		Response:     toJSON(result),
	}, nil
}

// ─── 4. MEDICATION REQUEST & DISPENSE ─────────────────────────────

func (s *SatuSehat) SyncMedicationRequest(patientFHIRID, practitionerFHIRID, encounterFHIRID, kfaCode, namaObat string) (*SyncResult, error) {
	resource := s.fhir.BuildMedicationRequest(patientFHIRID, practitionerFHIRID, encounterFHIRID, kfaCode, namaObat)
	resp, err := s.client.Post("/MedicationRequest", resource)
	if err != nil {
		return nil, fmt.Errorf("SATUSEHAT MedicationRequest POST failed: %w", err)
	}
	result, err := ReadResponse(resp)
	if err != nil {
		return nil, err
	}
	fhirID, _ := result["id"].(string)
	return &SyncResult{
		Success:      resp.StatusCode >= 200 && resp.StatusCode < 300,
		FHIRID:       fhirID,
		ResourceType: "MedicationRequest",
		Response:     toJSON(result),
	}, nil
}

func (s *SatuSehat) SyncMedicationDispense(patientFHIRID, practitionerFHIRID, medicationRequestID, kfaCode, namaObat string) (*SyncResult, error) {
	resource := s.fhir.BuildMedicationDispense(patientFHIRID, practitionerFHIRID, medicationRequestID, kfaCode, namaObat)
	resp, err := s.client.Post("/MedicationDispense", resource)
	if err != nil {
		return nil, fmt.Errorf("SATUSEHAT MedicationDispense POST failed: %w", err)
	}
	result, err := ReadResponse(resp)
	if err != nil {
		return nil, err
	}
	fhirID, _ := result["id"].(string)
	return &SyncResult{
		Success:      resp.StatusCode >= 200 && resp.StatusCode < 300,
		FHIRID:       fhirID,
		ResourceType: "MedicationDispense",
		Response:     toJSON(result),
	}, nil
}

// ─── 5. ENCOUNTER UPDATE (finished) ────────────────────────────────

func (s *SatuSehat) FinishEncounter(encounterFHIRID string) (*SyncResult, error) {
	// GET existing encounter first to preserve all fields
	getResp, err := s.client.Get("/Encounter/" + encounterFHIRID)
	if err != nil {
		return nil, fmt.Errorf("SATUSEHAT Encounter GET failed: %w", err)
	}
	existing, err := ReadResponse(getResp)
	if err != nil {
		return nil, fmt.Errorf("SATUSEHAT Encounter GET decode failed: %w", err)
	}
	if getResp.StatusCode < 200 || getResp.StatusCode >= 300 {
		return &SyncResult{
			Success:      false,
			FHIRID:       encounterFHIRID,
			ResourceType: "Encounter",
			Response:     toJSON(existing),
		}, nil
	}
	resource := s.fhir.BuildEncounterUpdate(existing)
	resp, err := s.client.Put("/Encounter/"+encounterFHIRID, resource)
	if err != nil {
		return nil, fmt.Errorf("SATUSEHAT Encounter PUT failed: %w", err)
	}
	result, err := ReadResponse(resp)
	if err != nil {
		return nil, err
	}
	return &SyncResult{
		Success:      resp.StatusCode >= 200 && resp.StatusCode < 300,
		FHIRID:       encounterFHIRID,
		ResourceType: "Encounter",
		Response:     toJSON(result),
	}, nil
}

// ─── Helpers ───────────────────────────────────────────────────────

func (s *SatuSehat) TestConnection() (map[string]interface{}, error) {
	return s.client.TestConnection()
}

func toJSON(v interface{}) string {
	b, _ := json.Marshal(v)
	return string(b)
}

func getUnit(key string) string {
	switch key {
	case "systolic", "diastolic":
		return "mmHg"
	case "heart_rate":
		return "beats/min"
	case "temperature":
		return "°C"
	case "weight":
		return "kg"
	case "height":
		return "cm"
	default:
		return ""
	}
}
