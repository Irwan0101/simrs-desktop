package satusehat

import (
	"fmt"
	"strconv"
	"strings"
	"time"
)

// ─── FHIR Resource Builders ────────────────────────────────────────

type FHIRConfig struct {
	OrgID string
}

func NewFHIRConfig(orgID string) *FHIRConfig {
	return &FHIRConfig{OrgID: orgID}
}

// splitName splits a full name into given (first token) and family (rest).
func splitName(nama string) (given, family string) {
	parts := strings.Fields(nama)
	if len(parts) == 0 {
		return "", ""
	}
	given = parts[0]
	if len(parts) > 1 {
		family = strings.Join(parts[1:], " ")
	}
	return given, family
}

// orgReference returns a location reference for the faskes.
func (f *FHIRConfig) orgReference() string {
	return "Organization/" + f.OrgID
}

// BuildPatient creates a FHIR Patient resource.
func (f *FHIRConfig) BuildPatient(nik, nama, tglLahir, jk string) map[string]interface{} {
	gender := "unknown"
	if jk == "L" {
		gender = "male"
	} else if jk == "P" {
		gender = "female"
	}
	given, family := splitName(nama)
	nameEntry := map[string]interface{}{
		"use":  "official",
		"text": nama,
	}
	if given != "" {
		nameEntry["given"] = given
	}
	if family != "" {
		nameEntry["family"] = family
	}
	return map[string]interface{}{
		"resourceType": "Patient",
		"identifier": []map[string]interface{}{
			{"system": "https://fhir.kemkes.go.id/id/nik", "value": nik},
		},
		"name":      []map[string]interface{}{nameEntry},
		"gender":    gender,
		"birthDate": tglLahir,
	}
}

// BuildEncounter creates a FHIR Encounter resource for RJ (AMB).
func (f *FHIRConfig) BuildEncounter(patientFHIRID, practitionerFHIRID, poli, tglDaftar, jamDaftar string) map[string]interface{} {
	return map[string]interface{}{
		"resourceType": "Encounter",
		"status":       "arrived",
		"class": map[string]interface{}{
			"system": "http://terminology.hl7.org/CodeSystem/v3-ActCode",
			"code":   "AMB",
			"display": "ambulatory",
		},
		"subject": map[string]interface{}{"reference": "Patient/" + patientFHIRID},
		"participant": []map[string]interface{}{
			{"individual": map[string]interface{}{"reference": "Practitioner/" + practitionerFHIRID}},
		},
		"period": map[string]interface{}{
			"start": tglDaftar + "T" + jamDaftar + ":00+07:00",
		},
		"location": []map[string]interface{}{
			{"location": map[string]interface{}{"reference": f.orgReference()}},
		},
		"serviceType": map[string]interface{}{
			"text": poli,
		},
	}
}

// BuildEncounterIGD creates an IGD Encounter (EMER).
func (f *FHIRConfig) BuildEncounterIGD(patientFHIRID, practitionerFHIRID string) map[string]interface{} {
	return map[string]interface{}{
		"resourceType": "Encounter",
		"status":       "arrived",
		"class": map[string]interface{}{
			"system": "http://terminology.hl7.org/CodeSystem/v3-ActCode",
			"code":   "EMER",
			"display": "emergency",
		},
		"subject": map[string]interface{}{"reference": "Patient/" + patientFHIRID},
		"participant": []map[string]interface{}{
			{"individual": map[string]interface{}{"reference": "Practitioner/" + practitionerFHIRID}},
		},
		"period": map[string]interface{}{
			"start": timeNowISO(),
		},
		"location": []map[string]interface{}{
			{"location": map[string]interface{}{"reference": f.orgReference()}},
		},
	}
}

// BuildObservation creates a FHIR Observation resource.
func (f *FHIRConfig) BuildObservation(patientFHIRID, encounterFHIRID, loincCode, loincName, value, unit string) map[string]interface{} {
	valFloat, _ := strconv.ParseFloat(value, 64)
	return map[string]interface{}{
		"resourceType": "Observation",
		"status":       "final",
		"code": map[string]interface{}{
			"coding": []map[string]interface{}{
				{"system": "http://loinc.org", "code": loincCode, "display": loincName},
			},
		},
		"subject":   map[string]interface{}{"reference": "Patient/" + patientFHIRID},
		"encounter": map[string]interface{}{"reference": "Encounter/" + encounterFHIRID},
		"valueQuantity": map[string]interface{}{
			"value": valFloat,
			"unit":  unit,
		},
	}
}

// BuildCondition creates a FHIR Condition resource.
func (f *FHIRConfig) BuildCondition(patientFHIRID, encounterFHIRID, icd10Code, diagnosisText string) map[string]interface{} {
	return map[string]interface{}{
		"resourceType": "Condition",
		"clinicalStatus": map[string]interface{}{
			"coding": []map[string]interface{}{
				{"system": "http://terminology.hl7.org/CodeSystem/condition-clinical", "code": "active"},
			},
		},
		"verificationStatus": map[string]interface{}{
			"coding": []map[string]interface{}{
				{"system": "http://terminology.hl7.org/CodeSystem/condition-ver-status", "code": "confirmed"},
			},
		},
		"category": []map[string]interface{}{
			{
				"coding": []map[string]interface{}{
					{"system": "http://terminology.hl7.org/CodeSystem/condition-category", "code": "encounter-diagnosis", "display": "Encounter Diagnosis"},
				},
			},
		},
		"code": map[string]interface{}{
			"coding": []map[string]interface{}{
				{"system": "http://hl7.org/fhir/sid/icd-10", "code": icd10Code, "display": diagnosisText},
			},
		},
		"subject":   map[string]interface{}{"reference": "Patient/" + patientFHIRID},
		"encounter": map[string]interface{}{"reference": "Encounter/" + encounterFHIRID},
	}
}

// BuildProcedure creates a FHIR Procedure resource.
func (f *FHIRConfig) BuildProcedure(patientFHIRID, encounterFHIRID, icd9Code, tindakanText string) map[string]interface{} {
	return map[string]interface{}{
		"resourceType": "Procedure",
		"status":       "completed",
		"subject":      map[string]interface{}{"reference": "Patient/" + patientFHIRID},
		"encounter":    map[string]interface{}{"reference": "Encounter/" + encounterFHIRID},
		"code": map[string]interface{}{
			"coding": []map[string]interface{}{
				{"system": "http://hl7.org/fhir/sid/icd-9-cm", "code": icd9Code, "display": tindakanText},
			},
		},
		"performedDateTime": timeNowISO(),
	}
}

// BuildMedicationRequest creates a FHIR MedicationRequest resource.
func (f *FHIRConfig) BuildMedicationRequest(patientFHIRID, practitionerFHIRID, encounterFHIRID, kfaCode, namaObat string) map[string]interface{} {
	return map[string]interface{}{
		"resourceType": "MedicationRequest",
		"status":       "active",
		"intent":       "order",
		"medicationCodeableConcept": map[string]interface{}{
			"coding": []map[string]interface{}{
				{"system": "http://sys-ids.kemkes.go.id/kfa", "code": kfaCode, "display": namaObat},
			},
		},
		"subject":   map[string]interface{}{"reference": "Patient/" + patientFHIRID},
		"encounter": map[string]interface{}{"reference": "Encounter/" + encounterFHIRID},
		"requester": map[string]interface{}{
			"agent": map[string]interface{}{"reference": "Practitioner/" + practitionerFHIRID},
		},
	}
}

// BuildMedicationDispense creates a FHIR MedicationDispense resource.
func (f *FHIRConfig) BuildMedicationDispense(patientFHIRID, practitionerFHIRID, medicationRequestID, kfaCode, namaObat string) map[string]interface{} {
	return map[string]interface{}{
		"resourceType": "MedicationDispense",
		"status":       "completed",
		"medicationCodeableConcept": map[string]interface{}{
			"coding": []map[string]interface{}{
				{"system": "http://sys-ids.kemkes.go.id/kfa", "code": kfaCode, "display": namaObat},
			},
		},
		"subject": map[string]interface{}{"reference": "Patient/" + patientFHIRID},
		"performer": []map[string]interface{}{
			{"actor": map[string]interface{}{"reference": "Practitioner/" + practitionerFHIRID}},
		},
		"authorizingPrescription": []map[string]interface{}{
			{"reference": "MedicationRequest/" + medicationRequestID},
		},
	}
}

// BuildEncounterUpdate creates an Encounter update with status finished.
// NOTE: For PUT, SATUSEHAT requires the full resource. Callers should GET first,
// then merge status=finished. This builder provides the minimal required fields.
func (f *FHIRConfig) BuildEncounterUpdate(existing map[string]interface{}) map[string]interface{} {
	if existing != nil {
		existing["status"] = "finished"
		return existing
	}
	return map[string]interface{}{
		"resourceType": "Encounter",
		"status":       "finished",
	}
}

// ─── Utility ───────────────────────────────────────────────────────

func timeNowISO() string {
	return time.Now().Format("2006-01-02T15:04:05+07:00")
}

// splitName is defined above.
// PractitionerReference builds the reference path for a practitioner.
func PractitionerReference(nik string) string {
	return fmt.Sprintf("Practitioner?identifier=https://fhir.kemkes.go.id/id/nik|%s", nik)
}

// PatientReference builds the reference path for a patient.
func PatientReference(nik string) string {
	return fmt.Sprintf("Patient?identifier=https://fhir.kemkes.go.id/id/nik|%s", nik)
}
