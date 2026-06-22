package satusehat

// ObservationService handles FHIR Observation resources.
type ObservationService struct {
	client *SatuSehatHTTPClient
	log    *SyncLogWriter
}

func NewObservationService(client *SatuSehatHTTPClient, log *SyncLogWriter) *ObservationService {
	return &ObservationService{client: client, log: log}
}

func (s *ObservationService) Create(in ObservationInput) (*SyncResult, error) {
	resource := MapToFHIRObservation(in)
	resp, err := s.client.Post("/Observation", resource)
	if err != nil {
		s.log.Log("Observation", 0, resource, err)
		return nil, err
	}
	fhirID, _ := resp.Body["id"].(string)
	if resp.StatusCode >= 300 {
		err := parseFHIRError(resp)
		s.log.Log("Observation", 0, resource, err)
		return &SyncResult{Success: false, FHIRID: fhirID, ResourceType: "Observation", Response: resp.Raw}, nil
	}
	return &SyncResult{Success: true, FHIRID: fhirID, ResourceType: "Observation", Response: resp.Raw}, nil
}

func (s *ObservationService) CreateVitalSigns(patientFHIRID, encounterFHIRID string, vitals map[string]string) []*SyncResult {
	var results []*SyncResult
	for key, val := range vitals {
		if val == "" {
			continue
		}
		loinc, ok := VitalSignLOINC[key]
		if !ok {
			continue
		}
		r, err := s.Create(ObservationInput{
			PatientFHIRID:   patientFHIRID,
			EncounterFHIRID: encounterFHIRID,
			LOINCCode:       loinc[0],
			LOINCName:       loinc[1],
			Value:           val,
			Unit:            VitalUnit(key),
			Category:        "vital-signs",
		})
		if err != nil {
			results = append(results, &SyncResult{Success: false, ResourceType: "Observation", Response: err.Error()})
			continue
		}
		results = append(results, r)
	}
	return results
}

// ConditionService handles FHIR Condition resources.
type ConditionService struct {
	client *SatuSehatHTTPClient
	log    *SyncLogWriter
}

func NewConditionService(client *SatuSehatHTTPClient, log *SyncLogWriter) *ConditionService {
	return &ConditionService{client: client, log: log}
}

func (s *ConditionService) Create(in ConditionInput) (*SyncResult, error) {
	resource := MapToFHIRCondition(in)
	resp, err := s.client.Post("/Condition", resource)
	if err != nil {
		s.log.Log("Condition", 0, resource, err)
		return nil, err
	}
	fhirID, _ := resp.Body["id"].(string)
	if resp.StatusCode >= 300 {
		err := parseFHIRError(resp)
		s.log.Log("Condition", 0, resource, err)
		return &SyncResult{Success: false, FHIRID: fhirID, ResourceType: "Condition", Response: resp.Raw}, nil
	}
	return &SyncResult{Success: true, FHIRID: fhirID, ResourceType: "Condition", Response: resp.Raw}, nil
}

// ProcedureService handles FHIR Procedure resources.
type ProcedureService struct {
	client *SatuSehatHTTPClient
	log    *SyncLogWriter
}

func NewProcedureService(client *SatuSehatHTTPClient, log *SyncLogWriter) *ProcedureService {
	return &ProcedureService{client: client, log: log}
}

func (s *ProcedureService) Create(in ProcedureInput) (*SyncResult, error) {
	resource := MapToFHIRProcedure(in)
	resp, err := s.client.Post("/Procedure", resource)
	if err != nil {
		s.log.Log("Procedure", 0, resource, err)
		return nil, err
	}
	fhirID, _ := resp.Body["id"].(string)
	if resp.StatusCode >= 300 {
		err := parseFHIRError(resp)
		s.log.Log("Procedure", 0, resource, err)
		return &SyncResult{Success: false, FHIRID: fhirID, ResourceType: "Procedure", Response: resp.Raw}, nil
	}
	return &SyncResult{Success: true, FHIRID: fhirID, ResourceType: "Procedure", Response: resp.Raw}, nil
}
