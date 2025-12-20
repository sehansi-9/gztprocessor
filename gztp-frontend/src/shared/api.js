import axios from 'axios';
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

// Draft transactions (common)
export const fetchTransactions = (number) => {
    return axios.get(`${BACKEND_URL}/transactions/${number}`);
};

export const saveTransactions = (number, payload) => {
    return axios.post(
        `${BACKEND_URL}/transactions/${number}`,
        payload,
        { headers: { 'Content-Type': 'application/json' } }
    );
};

export const setWarning = (number, warning) => {
    return axios.post(
        `${BACKEND_URL}/transactions/${number}/warning`,
        { warning }
    );
};

// Org/Mindep
export const fetchMindepByFormat = (format, date, number) => {
    return axios.get(`${BACKEND_URL}/mindep/${format}/${date}/${number}`);
};

export const fetchMindepState = (date, number) => {
    return axios.get(`${BACKEND_URL}/mindep/state/${date}/${number}`);
};

export const fetchMindepCommitted = (startDate, endDate) => {
    return axios.get(`${BACKEND_URL}/mindep/state/gazettes/${startDate}/${endDate}`);
};

export const fetchMindepDrafts = (startDate, endDate) => {
    return axios.get(`${BACKEND_URL}/info/mindep/${startDate}/${endDate}`);
};

export const commitMindepInitial = (date, number, payload) => {
    return axios.post(`${BACKEND_URL}/mindep/initial/${date}/${number}`, payload);
};

export const commitMindepAmendment = (date, number, payload) => {
    return axios.post(`${BACKEND_URL}/mindep/amendment/${date}/${number}`, payload);
};

// Person
export const fetchPersonByDate = (date, number) => {
    return axios.get(`${BACKEND_URL}/person/${date}/${number}`);
};

export const fetchPersonState = (date, number) => {
    return axios.get(`${BACKEND_URL}/person/state/${date}/${number}`);
};

export const fetchPersonCommitted = (startDate, endDate) => {
    return axios.get(`${BACKEND_URL}/person/state/gazettes/${startDate}/${endDate}`);
};

export const fetchPersonDrafts = (startDate, endDate) => {
    return axios.get(`${BACKEND_URL}/info/person/${startDate}/${endDate}`);
};

export const commitPerson = (date, number, payload) => {
    return axios.post(`${BACKEND_URL}/person/${date}/${number}`, payload);
};


