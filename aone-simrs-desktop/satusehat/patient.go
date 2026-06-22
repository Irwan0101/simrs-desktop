package satusehat

// PatientService handles FHIR Patient resources.
type PatientService struct {
	client *SatuSehatHTTPClient
	log    *SyncLogWriter
}

func NewPatientService(client *SatuSehatHTTPClient, log *SyncLogWriter) *PatientService {
	return &PatientService{client: client, log: log}
}

func (s *PatientService) GetByNIK(nik string) (string, error) {
	resp, err := s.client.Get(PatientQueryByNIK(nik))
	if err != nil {
		return "", err
	}
	entry, ok := resp.Body["entry"].([]interface{})
	if !ok || len(entry) == 0 {
		return "", nil
	}
	first, _ := entry[0].(map[string]interface{})
	resource, _ := first["resource"].(map[string]interface{})
	id, _ := resource["id"].(string)
	return id, nil
}

func (s *PatientService) Create(in PatientInput) (string, error) {
	resource := MapToFHIRPatient(in)
	resp, err := s.client.Post("/Patient", resource)
	if err != nil {
		s.log.Log("Patient", 0, resource, err)
		return "", err
	}
	if resp.StatusCode >= 300 {
		err := parseFHIRError(resp)
		s.log.Log("Patient", 0, resource, err)
		return "", err
	}
	id, _ := resp.Body["id"].(string)
	return id, nil
}

// PractitionerService handles FHIR Practitioner resources.
type PractitionerService struct {
	client *SatuSehatHTTPClient
	log    *SyncLogWriter
}

func NewPractitionerService(client *SatuSehatHTTPClient, log *SyncLogWriter) *PractitionerService {
	return &PractitionerService{client: client, log: log}
}

func (s *PractitionerService) GetByNIK(nik string) (string, error) {
	resp, err := s.client.Get(PractitionerQueryByNIK(nik))
	if err != nil {
		return "", err
	}
	entry, ok := resp.Body["entry"].([]interface{})
	if !ok || len(entry) == 0 {
		return "", nil
	}
	first, _ := entry[0].(map[string]interface{})
	resource, _ := first["resource"].(map[string]interface{})
	id, _ := resource["id"].(string)
	return id, nil
}

func (s *PractitionerService) Create(in PractitionerInput) (string, error) {
	resource := MapToFHIRPractitioner(in)
	resp, err := s.client.Post("/Practitioner", resource)
	if err != nil {
		s.log.Log("Practitioner", 0, resource, err)
		return "", err
	}
	if resp.StatusCode >= 300 {
		err := parseFHIRError(resp)
		s.log.Log("Practitioner", 0, resource, err)
		return "", err
	}
	id, _ := resp.Body["id"].(string)
	return id, nil
}
