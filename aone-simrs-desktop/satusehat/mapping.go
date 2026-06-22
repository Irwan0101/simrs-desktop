package satusehat

import (
	"fmt"
	"strconv"
	"time"
)

// ═════════════════════════════════════════════════════════════════════
// MAPPING LAYER — converts AONE SIMRS internal data → FHIR R4 resources
// Each function is self-contained; no dependency on FHIRConfig struct.
// ═════════════════════════════════════════════════════════════════════

func mapGender(jk string) string {
	switch jk {
	case "L":
		return "male"
	case "P":
		return "female"
	}
	return "unknown"
}

func isoNow() string {
	return time.Now().Format("2006-01-02T15:04:05+07:00")
}

func isoDate(tgl string) string {
	if len(tgl) == 10 {
		return tgl + "T00:00:00+07:00"
	}
	return isoNow()
}

// ─── Patient ────────────────────────────────────────────────────────
type PatientInput struct {
	NIK         string
	Nama        string
	TglLahir    string
	JenisKelamin string
	NoRM        string
	NoBPJS      string
	Alamat      string
	NoTelp      string
}

func MapToFHIRPatient(in PatientInput) map[string]interface{} {
	given, family := splitName(in.Nama)
	nameEntry := map[string]interface{}{"use": "official", "text": in.Nama}
	if given != "" {
		nameEntry["given"] = given
	}
	if family != "" {
		nameEntry["family"] = family
	}
	identifiers := []map[string]interface{}{
		{"system": "https://fhir.kemkes.go.id/id/nik", "value": in.NIK},
	}
	if in.NoRM != "" {
		identifiers = append(identifiers, map[string]interface{}{
			"system": "http://sys-ids.kemkes.go.id/rm", "value": in.NoRM,
		})
	}
	if in.NoBPJS != "" {
		identifiers = append(identifiers, map[string]interface{}{
			"system": "https://fhir.kemkes.go.id/id/no-bpjs", "value": in.NoBPJS,
		})
	}
	resource := map[string]interface{}{
		"resourceType": "Patient",
		"identifier":   identifiers,
		"name":         []map[string]interface{}{nameEntry},
		"gender":       mapGender(in.JenisKelamin),
		"birthDate":    in.TglLahir,
	}
	if in.Alamat != "" {
		resource["address"] = []map[string]interface{}{
			{"text": in.Alamat},
		}
	}
	if in.NoTelp != "" {
		resource["telecom"] = []map[string]interface{}{
			{"system": "phone", "value": in.NoTelp, "use": "mobile"},
		}
	}
	return resource
}

// ─── Practitioner ───────────────────────────────────────────────────
type PractitionerInput struct {
	NIK        string
	Nama       string
	NoSTR      string
	Spesialis  string
}

func MapToFHIRPractitioner(in PractitionerInput) map[string]interface{} {
	given, family := splitName(in.Nama)
	nameEntry := map[string]interface{}{"use": "official", "text": in.Nama}
	if given != "" {
		nameEntry["given"] = given
	}
	if family != "" {
		nameEntry["family"] = family
	}
	identifiers := []map[string]interface{}{
		{"system": "https://fhir.kemkes.go.id/id/nik", "value": in.NIK},
	}
	if in.NoSTR != "" {
		identifiers = append(identifiers, map[string]interface{}{
			"system": "https://fhir.kemkes.go.id/id/str", "value": in.NoSTR,
		})
	}
	resource := map[string]interface{}{
		"resourceType": "Practitioner",
		"identifier":   identifiers,
		"name":         []map[string]interface{}{nameEntry},
	}
	if in.Spesialis != "" {
		resource["qualification"] = []map[string]interface{}{
			{"code": map[string]interface{}{
				"coding": []map[string]interface{}{
					{"system": "http://terminology.hl7.org/CodeSystem/v2-0360", "code": in.Spesialis, "display": in.Spesialis},
				},
			}},
		}
	}
	return resource
}

// ─── Encounter ──────────────────────────────────────────────────────
type EncounterInput struct {
	PatientFHIRID     string
	PractitionerFHIRID string
	OrgID             string
	Poli              string
	TglDaftar         string
	JamDaftar         string
	ClassCode         string // AMB, EMER, IMP
	ClassDisplay      string
}

func MapToFHIREncounter(in EncounterInput) map[string]interface{} {
	if in.ClassCode == "" {
		in.ClassCode = "AMB"
		in.ClassDisplay = "ambulatory"
	}
	periodStart := isoNow()
	if in.TglDaftar != "" && in.JamDaftar != "" {
		periodStart = in.TglDaftar + "T" + in.JamDaftar + ":00+07:00"
	}
	resource := map[string]interface{}{
		"resourceType": "Encounter",
		"status":       "arrived",
		"class": map[string]interface{}{
			"system":  "http://terminology.hl7.org/CodeSystem/v3-ActCode",
			"code":    in.ClassCode,
			"display": in.ClassDisplay,
		},
		"subject": map[string]interface{}{"reference": "Patient/" + in.PatientFHIRID},
		"participant": []map[string]interface{}{
			{"individual": map[string]interface{}{"reference": "Practitioner/" + in.PractitionerFHIRID}},
		},
		"period": map[string]interface{}{
			"start": periodStart,
		},
		"location": []map[string]interface{}{
			{"location": map[string]interface{}{"reference": "Organization/" + in.OrgID}},
		},
	}
	if in.Poli != "" {
		resource["serviceType"] = map[string]interface{}{"text": in.Poli}
	}
	return resource
}

// ─── Observation (vital sign / lab result) ──────────────────────────
type ObservationInput struct {
	PatientFHIRID   string
	EncounterFHIRID string
	LOINCCode       string
	LOINCName       string
	Value           string
	Unit            string
	Category        string // vital-signs, laboratory, imaging
	Status          string // final, preliminary, registered
	Issued          string // optional, defaults to now
}

func MapToFHIRObservation(in ObservationInput) map[string]interface{} {
	valFloat, _ := strconv.ParseFloat(in.Value, 64)
	if in.Status == "" {
		in.Status = "final"
	}
	if in.Category == "" {
		in.Category = "vital-signs"
	}
	obs := map[string]interface{}{
		"resourceType": "Observation",
		"status":       in.Status,
		"category": []map[string]interface{}{
			{"coding": []map[string]interface{}{
				{"system": "http://terminology.hl7.org/CodeSystem/observation-category", "code": in.Category},
			}},
		},
		"code": map[string]interface{}{
			"coding": []map[string]interface{}{
				{"system": "http://loinc.org", "code": in.LOINCCode, "display": in.LOINCName},
			},
		},
		"subject":   map[string]interface{}{"reference": "Patient/" + in.PatientFHIRID},
		"encounter": map[string]interface{}{"reference": "Encounter/" + in.EncounterFHIRID},
		"valueQuantity": map[string]interface{}{
			"value": valFloat,
			"unit":  in.Unit,
		},
	}
	if in.Issued != "" {
		obs["issued"] = in.Issued
	}
	return obs
}

// LOINC codes for common vitals
var VitalSignLOINC = map[string][2]string{
	"systolic":    {"8480-6", "Systolic Blood Pressure"},
	"diastolic":   {"8462-4", "Diastolic Blood Pressure"},
	"heart_rate":  {"8867-4", "Heart Rate"},
	"temperature": {"8310-5", "Body Temperature"},
	"weight":      {"29463-7", "Body Weight"},
	"height":      {"8302-2", "Body Height"},
	"respiratory": {"9279-1", "Respiratory Rate"},
	"o2_sat":      {"2708-6", "Oxygen Saturation"},
}

func VitalUnit(key string) string {
	switch key {
	case "systolic", "diastolic":
		return "mmHg"
	case "heart_rate", "respiratory":
		return "beats/min"
	case "temperature":
		return "°C"
	case "weight":
		return "kg"
	case "height":
		return "cm"
	case "o2_sat":
		return "%"
	}
	return ""
}

func MapVitalSigns(patientFHIRID, encounterFHIRID string, vitals map[string]string) []map[string]interface{} {
	var results []map[string]interface{}
	for key, val := range vitals {
		if val == "" {
			continue
		}
		loinc, ok := VitalSignLOINC[key]
		if !ok {
			continue
		}
		results = append(results, MapToFHIRObservation(ObservationInput{
			PatientFHIRID:   patientFHIRID,
			EncounterFHIRID: encounterFHIRID,
			LOINCCode:       loinc[0],
			LOINCName:       loinc[1],
			Value:           val,
			Unit:            VitalUnit(key),
			Category:        "vital-signs",
		}))
	}
	return results
}

// ─── Condition ──────────────────────────────────────────────────────
type ConditionInput struct {
	PatientFHIRID   string
	EncounterFHIRID string
	ICD10Code       string
	DiagnosisText   string
	ClinicalStatus  string // active, recurrence, relapse, inactive, remission, resolved
	VerifStatus     string // unconfirmed, provisional, differential, confirmed, refuted, entered-in-error
}

func MapToFHIRCondition(in ConditionInput) map[string]interface{} {
	if in.ClinicalStatus == "" {
		in.ClinicalStatus = "active"
	}
	if in.VerifStatus == "" {
		in.VerifStatus = "confirmed"
	}
	return map[string]interface{}{
		"resourceType": "Condition",
		"clinicalStatus": map[string]interface{}{
			"coding": []map[string]interface{}{
				{"system": "http://terminology.hl7.org/CodeSystem/condition-clinical", "code": in.ClinicalStatus},
			},
		},
		"verificationStatus": map[string]interface{}{
			"coding": []map[string]interface{}{
				{"system": "http://terminology.hl7.org/CodeSystem/condition-ver-status", "code": in.VerifStatus},
			},
		},
		"category": []map[string]interface{}{
			{"coding": []map[string]interface{}{
				{"system": "http://terminology.hl7.org/CodeSystem/condition-category", "code": "encounter-diagnosis", "display": "Encounter Diagnosis"},
			}},
		},
		"code": map[string]interface{}{
			"coding": []map[string]interface{}{
				{"system": "http://hl7.org/fhir/sid/icd-10", "code": in.ICD10Code, "display": in.DiagnosisText},
			},
		},
		"subject":   map[string]interface{}{"reference": "Patient/" + in.PatientFHIRID},
		"encounter": map[string]interface{}{"reference": "Encounter/" + in.EncounterFHIRID},
	}
}

// ─── Procedure ──────────────────────────────────────────────────────
type ProcedureInput struct {
	PatientFHIRID    string
	EncounterFHIRID  string
	ICD9CMCode       string
	TindakanText     string
	PerformedDate    string // optional
	Status           string // preparation, in-progress, completed, stopped, entered-in-error
}

func MapToFHIRProcedure(in ProcedureInput) map[string]interface{} {
	if in.Status == "" {
		in.Status = "completed"
	}
	performed := in.PerformedDate
	if performed == "" {
		performed = isoNow()
	}
	return map[string]interface{}{
		"resourceType": "Procedure",
		"status":       in.Status,
		"subject":      map[string]interface{}{"reference": "Patient/" + in.PatientFHIRID},
		"encounter":    map[string]interface{}{"reference": "Encounter/" + in.EncounterFHIRID},
		"code": map[string]interface{}{
			"coding": []map[string]interface{}{
				{"system": "http://hl7.org/fhir/sid/icd-9-cm", "code": in.ICD9CMCode, "display": in.TindakanText},
			},
		},
		"performedDateTime": performed,
	}
}

// ─── ServiceRequest (lab/rad order) ─────────────────────────────────
type ServiceRequestInput struct {
	PatientFHIRID     string
	PractitionerFHIRID string
	EncounterFHIRID   string
	OrderCode         string
	OrderName         string
	Category          string // laboratory, radiology
	Reason            string
	Priority          string // routine, urgent, asap, stat
}

func MapToFHIRServiceRequest(in ServiceRequestInput) map[string]interface{} {
	if in.Priority == "" {
		in.Priority = "routine"
	}
	sr := map[string]interface{}{
		"resourceType": "ServiceRequest",
		"status":       "active",
		"intent":       "order",
		"category": []map[string]interface{}{
			{"coding": []map[string]interface{}{
				{"system": "http://terminology.hl7.org/CodeSystem/service-category", "code": in.Category},
			}},
		},
		"code": map[string]interface{}{
			"coding": []map[string]interface{}{
				{"system": "http://loinc.org", "code": in.OrderCode, "display": in.OrderName},
			},
		},
		"subject":   map[string]interface{}{"reference": "Patient/" + in.PatientFHIRID},
		"encounter": map[string]interface{}{"reference": "Encounter/" + in.EncounterFHIRID},
		"requester": map[string]interface{}{
			"agent": map[string]interface{}{"reference": "Practitioner/" + in.PractitionerFHIRID},
		},
		"priority": in.Priority,
	}
	if in.Reason != "" {
		sr["reasonCode"] = []map[string]interface{}{
			{"text": in.Reason},
		}
	}
	return sr
}

// ─── Specimen (lab sample) ──────────────────────────────────────────
type SpecimenInput struct {
	PatientFHIRID   string
	PractitionerFHIRID string
	TypeCode        string // e.g. 122555007 (Venous blood), 258580003 (Urine)
	TypeDisplay     string
	CollectedDate   string
	BodySite        string
	Condition       string // satisfactory, contaminated
}

func MapToFHIRSpecimen(in SpecimenInput) map[string]interface{} {
	if in.Condition == "" {
		in.Condition = "satisfactory"
	}
	if in.CollectedDate == "" {
		in.CollectedDate = isoNow()
	}
	return map[string]interface{}{
		"resourceType": "Specimen",
		"status":       "available",
		"type": map[string]interface{}{
			"coding": []map[string]interface{}{
				{"system": "http://snomed.info/sct", "code": in.TypeCode, "display": in.TypeDisplay},
			},
		},
		"subject": map[string]interface{}{"reference": "Patient/" + in.PatientFHIRID},
		"collection": map[string]interface{}{
			"collectedDateTime": in.CollectedDate,
			"collector":         map[string]interface{}{"reference": "Practitioner/" + in.PractitionerFHIRID},
		},
	}
}

// ─── DiagnosticReport (lab/rad result report) ───────────────────────
type DiagnosticReportInput struct {
	PatientFHIRID     string
	PractitionerFHIRID string
	EncounterFHIRID   string
	Category          string // LAB, RAD
	Code              string
	Display           string
	Conclusion        string
	Issued            string
	ResultRefs        []string // FHIR IDs of Observation resources
	ImagingRefs       []string // FHIR IDs of ImagingStudy resources
}

func MapToFHIRDiagnosticReport(in DiagnosticReportInput) map[string]interface{} {
	if in.Issued == "" {
		in.Issued = isoNow()
	}
	dr := map[string]interface{}{
		"resourceType": "DiagnosticReport",
		"status":       "final",
		"category": []map[string]interface{}{
			{"coding": []map[string]interface{}{
				{"system": "http://terminology.hl7.org/CodeSystem/v2-0074", "code": in.Category},
			}},
		},
		"code": map[string]interface{}{
			"coding": []map[string]interface{}{
				{"system": "http://loinc.org", "code": in.Code, "display": in.Display},
			},
		},
		"subject":   map[string]interface{}{"reference": "Patient/" + in.PatientFHIRID},
		"encounter": map[string]interface{}{"reference": "Encounter/" + in.EncounterFHIRID},
		"issued":    in.Issued,
		"performer": []map[string]interface{}{
			{"actor": map[string]interface{}{"reference": "Organization/" + "10000001"}},
		},
	}
	var results []map[string]interface{}
	for _, r := range in.ResultRefs {
		results = append(results, map[string]interface{}{"reference": "Observation/" + r})
	}
	for _, r := range in.ImagingRefs {
		results = append(results, map[string]interface{}{"reference": "ImagingStudy/" + r})
	}
	if len(results) > 0 {
		dr["result"] = results
	}
	if in.Conclusion != "" {
		dr["conclusion"] = in.Conclusion
	}
	return dr
}

// ─── CarePlan ───────────────────────────────────────────────────────
type CarePlanInput struct {
	PatientFHIRID     string
	PractitionerFHIRID string
	EncounterFHIRID   string
	Title             string
	Description       string
	Goal              string
	Intent            string // proposal, plan, order, option
}

func MapToFHIRCarePlan(in CarePlanInput) map[string]interface{} {
	if in.Intent == "" {
		in.Intent = "plan"
	}
	cp := map[string]interface{}{
		"resourceType": "CarePlan",
		"status":       "active",
		"intent":       in.Intent,
		"title":        in.Title,
		"subject":      map[string]interface{}{"reference": "Patient/" + in.PatientFHIRID},
		"encounter":    map[string]interface{}{"reference": "Encounter/" + in.EncounterFHIRID},
	}
	if in.Description != "" {
		cp["description"] = in.Description
	}
	if in.Goal != "" {
		cp["goal"] = []map[string]interface{}{
			{"description": map[string]interface{}{"text": in.Goal}},
		}
	}
	if in.PractitionerFHIRID != "" {
		cp["careTeam"] = []map[string]interface{}{
			{"participant": []map[string]interface{}{
				{"member": map[string]interface{}{"reference": "Practitioner/" + in.PractitionerFHIRID}},
			}},
		}
	}
	return cp
}

// ─── MedicationRequest ──────────────────────────────────────────────
type MedicationRequestInput struct {
	PatientFHIRID       string
	PractitionerFHIRID  string
	EncounterFHIRID     string
	KFACode             string
	NamaObat            string
	Dosis               string
	Route               string // PO, IV, IM, SC
	Frequency           string
	Duration            string
}

func MapToFHIRMedicationRequest(in MedicationRequestInput) map[string]interface{} {
	mr := map[string]interface{}{
		"resourceType": "MedicationRequest",
		"status":       "active",
		"intent":       "order",
		"medicationCodeableConcept": map[string]interface{}{
			"coding": []map[string]interface{}{
				{"system": "http://sys-ids.kemkes.go.id/kfa", "code": in.KFACode, "display": in.NamaObat},
			},
		},
		"subject":   map[string]interface{}{"reference": "Patient/" + in.PatientFHIRID},
		"encounter": map[string]interface{}{"reference": "Encounter/" + in.EncounterFHIRID},
		"requester": map[string]interface{}{
			"agent": map[string]interface{}{"reference": "Practitioner/" + in.PractitionerFHIRID},
		},
	}
	if in.Dosis != "" || in.Route != "" || in.Frequency != "" {
		dosage := map[string]interface{}{}
		if in.Dosis != "" {
			dosage["doseAndRate"] = []map[string]interface{}{
				{"doseQuantity": map[string]interface{}{"value": in.Dosis}},
			}
		}
		if in.Route != "" {
			dosage["route"] = map[string]interface{}{
				"coding": []map[string]interface{}{
					{"system": "http://terminology.hl7.org/CodeSystem/v3-RouteOfAdministration", "code": in.Route},
				},
			}
		}
		if in.Frequency != "" {
			dosage["timing"] = map[string]interface{}{
				"code": map[string]interface{}{"text": in.Frequency},
			}
		}
		mr["dosageInstruction"] = []map[string]interface{}{dosage}
	}
	return mr
}

// ─── MedicationDispense ─────────────────────────────────────────────
type MedicationDispenseInput struct {
	PatientFHIRID          string
	PractitionerFHIRID     string
	MedicationRequestFHIRID string
	KFACode                string
	NamaObat               string
	Quantity               string
	WhenPrepared           string
}

func MapToFHIRMedicationDispense(in MedicationDispenseInput) map[string]interface{} {
	md := map[string]interface{}{
		"resourceType": "MedicationDispense",
		"status":       "completed",
		"medicationCodeableConcept": map[string]interface{}{
			"coding": []map[string]interface{}{
				{"system": "http://sys-ids.kemkes.go.id/kfa", "code": in.KFACode, "display": in.NamaObat},
			},
		},
		"subject": map[string]interface{}{"reference": "Patient/" + in.PatientFHIRID},
		"performer": []map[string]interface{}{
			{"actor": map[string]interface{}{"reference": "Practitioner/" + in.PractitionerFHIRID}},
		},
		"authorizingPrescription": []map[string]interface{}{
			{"reference": "MedicationRequest/" + in.MedicationRequestFHIRID},
		},
	}
	if in.Quantity != "" {
		qty, _ := strconv.ParseFloat(in.Quantity, 64)
		md["quantity"] = map[string]interface{}{
			"value": qty,
		}
	}
	if in.WhenPrepared != "" {
		md["whenPrepared"] = in.WhenPrepared
	}
	return md
}

// ─── ImagingStudy ───────────────────────────────────────────────────
type ImagingStudyInput struct {
	PatientFHIRID     string
	PractitionerFHIRID string
	EncounterFHIRID   string
	Modalitas         string // CT, MR, US, XR, etc.
	Pemeriksaan       string
	AccessionNo       string
	DICOMStudyUID     string
	SeriesCount       int
	InstanceCount     int
}

func MapToFHIRImagingStudy(in ImagingStudyInput) map[string]interface{} {
	return map[string]interface{}{
		"resourceType": "ImagingStudy",
		"status":       "available",
		"subject":      map[string]interface{}{"reference": "Patient/" + in.PatientFHIRID},
		"encounter":    map[string]interface{}{"reference": "Encounter/" + in.EncounterFHIRID},
		"modality": []map[string]interface{}{
			{"system": "http://dicom.nema.org/resources/ontology/DCM", "code": in.Modalitas},
		},
		"reasonCode": []map[string]interface{}{
			{"text": in.Pemeriksaan},
		},
	}
}

// ─── Reference Helpers ──────────────────────────────────────────────
func FHIRRef(resourceType, id string) string {
	return fmt.Sprintf("%s/%s", resourceType, id)
}

func PractitionerQueryByNIK(nik string) string {
	return fmt.Sprintf("/Practitioner?identifier=https://fhir.kemkes.go.id/id/nik|%s", nik)
}

func PatientQueryByNIK(nik string) string {
	return fmt.Sprintf("/Patient?identifier=https://fhir.kemkes.go.id/id/nik|%s", nik)
}
