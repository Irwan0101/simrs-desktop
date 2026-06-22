package satusehat

// ServiceRequestService handles FHIR ServiceRequest resources (lab/rad orders).
type ServiceRequestService struct {
	client *SatuSehatHTTPClient
	log    *SyncLogWriter
}

func NewServiceRequestService(client *SatuSehatHTTPClient, log *SyncLogWriter) *ServiceRequestService {
	return &ServiceRequestService{client: client, log: log}
}

func (s *ServiceRequestService) Create(in ServiceRequestInput) (*SyncResult, error) {
	resource := MapToFHIRServiceRequest(in)
	resp, err := s.client.Post("/ServiceRequest", resource)
	if err != nil {
		s.log.Log("ServiceRequest", 0, resource, err)
		return nil, err
	}
	fhirID, _ := resp.Body["id"].(string)
	if resp.StatusCode >= 300 {
		err := parseFHIRError(resp)
		s.log.Log("ServiceRequest", 0, resource, err)
		return &SyncResult{Success: false, FHIRID: fhirID, ResourceType: "ServiceRequest", Response: resp.Raw}, nil
	}
	return &SyncResult{Success: true, FHIRID: fhirID, ResourceType: "ServiceRequest", Response: resp.Raw}, nil
}

// SpecimenService handles FHIR Specimen resources.
type SpecimenService struct {
	client *SatuSehatHTTPClient
	log    *SyncLogWriter
}

func NewSpecimenService(client *SatuSehatHTTPClient, log *SyncLogWriter) *SpecimenService {
	return &SpecimenService{client: client, log: log}
}

func (s *SpecimenService) Create(in SpecimenInput) (*SyncResult, error) {
	resource := MapToFHIRSpecimen(in)
	resp, err := s.client.Post("/Specimen", resource)
	if err != nil {
		s.log.Log("Specimen", 0, resource, err)
		return nil, err
	}
	fhirID, _ := resp.Body["id"].(string)
	if resp.StatusCode >= 300 {
		err := parseFHIRError(resp)
		s.log.Log("Specimen", 0, resource, err)
		return &SyncResult{Success: false, FHIRID: fhirID, ResourceType: "Specimen", Response: resp.Raw}, nil
	}
	return &SyncResult{Success: true, FHIRID: fhirID, ResourceType: "Specimen", Response: resp.Raw}, nil
}

// DiagnosticReportService handles FHIR DiagnosticReport resources.
type DiagnosticReportService struct {
	client *SatuSehatHTTPClient
	log    *SyncLogWriter
}

func NewDiagnosticReportService(client *SatuSehatHTTPClient, log *SyncLogWriter) *DiagnosticReportService {
	return &DiagnosticReportService{client: client, log: log}
}

func (s *DiagnosticReportService) Create(in DiagnosticReportInput) (*SyncResult, error) {
	resource := MapToFHIRDiagnosticReport(in)
	resp, err := s.client.Post("/DiagnosticReport", resource)
	if err != nil {
		s.log.Log("DiagnosticReport", 0, resource, err)
		return nil, err
	}
	fhirID, _ := resp.Body["id"].(string)
	if resp.StatusCode >= 300 {
		err := parseFHIRError(resp)
		s.log.Log("DiagnosticReport", 0, resource, err)
		return &SyncResult{Success: false, FHIRID: fhirID, ResourceType: "DiagnosticReport", Response: resp.Raw}, nil
	}
	return &SyncResult{Success: true, FHIRID: fhirID, ResourceType: "DiagnosticReport", Response: resp.Raw}, nil
}
