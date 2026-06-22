package satusehat

// EncounterService handles FHIR Encounter resources.
type EncounterService struct {
	client *SatuSehatHTTPClient
	log    *SyncLogWriter
}

func NewEncounterService(client *SatuSehatHTTPClient, log *SyncLogWriter) *EncounterService {
	return &EncounterService{client: client, log: log}
}

// CreateRJ creates an ambulatory encounter (rawat jalan).
func (s *EncounterService) CreateRJ(in EncounterInput) (*SyncResult, error) {
	in.ClassCode = "AMB"
	in.ClassDisplay = "ambulatory"
	return s.create(in)
}

// CreateIGD creates an emergency encounter.
func (s *EncounterService) CreateIGD(in EncounterInput) (*SyncResult, error) {
	in.ClassCode = "EMER"
	in.ClassDisplay = "emergency"
	return s.create(in)
}

// CreateRanap creates an inpatient encounter.
func (s *EncounterService) CreateRanap(in EncounterInput) (*SyncResult, error) {
	in.ClassCode = "IMP"
	in.ClassDisplay = "inpatient encounter"
	return s.create(in)
}

func (s *EncounterService) create(in EncounterInput) (*SyncResult, error) {
	resource := MapToFHIREncounter(in)
	resp, err := s.client.Post("/Encounter", resource)
	if err != nil {
		s.log.Log("Encounter", 0, resource, err)
		return nil, err
	}
	fhirID, _ := resp.Body["id"].(string)
	if resp.StatusCode >= 300 {
		err := parseFHIRError(resp)
		s.log.Log("Encounter", 0, resource, err)
		return &SyncResult{Success: false, FHIRID: fhirID, ResourceType: "Encounter", Response: resp.Raw}, nil
	}
	return &SyncResult{Success: true, FHIRID: fhirID, ResourceType: "Encounter", Response: resp.Raw}, nil
}

// Finish sets encounter status to finished (GET + PUT).
func (s *EncounterService) Finish(encounterFHIRID string) (*SyncResult, error) {
	getResp, err := s.client.Get("/Encounter/" + encounterFHIRID)
	if err != nil {
		return nil, err
	}
	if getResp.StatusCode >= 300 {
		return &SyncResult{Success: false, FHIRID: encounterFHIRID, ResourceType: "Encounter", Response: getResp.Raw}, nil
	}
	getResp.Body["status"] = "finished"
	resp, err := s.client.Put("/Encounter/"+encounterFHIRID, getResp.Body)
	if err != nil {
		return nil, err
	}
	fhirID, _ := resp.Body["id"].(string)
	if resp.StatusCode >= 300 {
		err := parseFHIRError(resp)
		s.log.Log("Encounter", 0, getResp.Body, err)
		return &SyncResult{Success: false, FHIRID: fhirID, ResourceType: "Encounter", Response: resp.Raw}, nil
	}
	return &SyncResult{Success: true, FHIRID: fhirID, ResourceType: "Encounter", Response: resp.Raw}, nil
}
