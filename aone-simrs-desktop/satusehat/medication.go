package satusehat

// MedicationRequestService handles FHIR MedicationRequest resources.
type MedicationRequestService struct {
	client *SatuSehatHTTPClient
	log    *SyncLogWriter
}

func NewMedicationRequestService(client *SatuSehatHTTPClient, log *SyncLogWriter) *MedicationRequestService {
	return &MedicationRequestService{client: client, log: log}
}

func (s *MedicationRequestService) Create(in MedicationRequestInput) (*SyncResult, error) {
	resource := MapToFHIRMedicationRequest(in)
	resp, err := s.client.Post("/MedicationRequest", resource)
	if err != nil {
		s.log.Log("MedicationRequest", 0, resource, err)
		return nil, err
	}
	fhirID, _ := resp.Body["id"].(string)
	if resp.StatusCode >= 300 {
		err := parseFHIRError(resp)
		s.log.Log("MedicationRequest", 0, resource, err)
		return &SyncResult{Success: false, FHIRID: fhirID, ResourceType: "MedicationRequest", Response: resp.Raw}, nil
	}
	return &SyncResult{Success: true, FHIRID: fhirID, ResourceType: "MedicationRequest", Response: resp.Raw}, nil
}

// MedicationDispenseService handles FHIR MedicationDispense resources.
type MedicationDispenseService struct {
	client *SatuSehatHTTPClient
	log    *SyncLogWriter
}

func NewMedicationDispenseService(client *SatuSehatHTTPClient, log *SyncLogWriter) *MedicationDispenseService {
	return &MedicationDispenseService{client: client, log: log}
}

func (s *MedicationDispenseService) Create(in MedicationDispenseInput) (*SyncResult, error) {
	resource := MapToFHIRMedicationDispense(in)
	resp, err := s.client.Post("/MedicationDispense", resource)
	if err != nil {
		s.log.Log("MedicationDispense", 0, resource, err)
		return nil, err
	}
	fhirID, _ := resp.Body["id"].(string)
	if resp.StatusCode >= 300 {
		err := parseFHIRError(resp)
		s.log.Log("MedicationDispense", 0, resource, err)
		return &SyncResult{Success: false, FHIRID: fhirID, ResourceType: "MedicationDispense", Response: resp.Raw}, nil
	}
	return &SyncResult{Success: true, FHIRID: fhirID, ResourceType: "MedicationDispense", Response: resp.Raw}, nil
}

// CarePlanService handles FHIR CarePlan resources.
type CarePlanService struct {
	client *SatuSehatHTTPClient
	log    *SyncLogWriter
}

func NewCarePlanService(client *SatuSehatHTTPClient, log *SyncLogWriter) *CarePlanService {
	return &CarePlanService{client: client, log: log}
}

func (s *CarePlanService) Create(in CarePlanInput) (*SyncResult, error) {
	resource := MapToFHIRCarePlan(in)
	resp, err := s.client.Post("/CarePlan", resource)
	if err != nil {
		s.log.Log("CarePlan", 0, resource, err)
		return nil, err
	}
	fhirID, _ := resp.Body["id"].(string)
	if resp.StatusCode >= 300 {
		err := parseFHIRError(resp)
		s.log.Log("CarePlan", 0, resource, err)
		return &SyncResult{Success: false, FHIRID: fhirID, ResourceType: "CarePlan", Response: resp.Raw}, nil
	}
	return &SyncResult{Success: true, FHIRID: fhirID, ResourceType: "CarePlan", Response: resp.Raw}, nil
}

// ImagingStudyService handles FHIR ImagingStudy resources.
// NOTE: Requires DICOM Router — confirm before use in production.
type ImagingStudyService struct {
	client *SatuSehatHTTPClient
	log    *SyncLogWriter
}

func NewImagingStudyService(client *SatuSehatHTTPClient, log *SyncLogWriter) *ImagingStudyService {
	return &ImagingStudyService{client: client, log: log}
}

func (s *ImagingStudyService) Create(in ImagingStudyInput) (*SyncResult, error) {
	resource := MapToFHIRImagingStudy(in)
	resp, err := s.client.Post("/ImagingStudy", resource)
	if err != nil {
		s.log.Log("ImagingStudy", 0, resource, err)
		return nil, err
	}
	fhirID, _ := resp.Body["id"].(string)
	if resp.StatusCode >= 300 {
		err := parseFHIRError(resp)
		s.log.Log("ImagingStudy", 0, resource, err)
		return &SyncResult{Success: false, FHIRID: fhirID, ResourceType: "ImagingStudy", Response: resp.Raw}, nil
	}
	return &SyncResult{Success: true, FHIRID: fhirID, ResourceType: "ImagingStudy", Response: resp.Raw}, nil
}
