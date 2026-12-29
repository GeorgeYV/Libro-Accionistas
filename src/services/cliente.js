import { generateClient } from 'aws-amplify/api';

let cliente;

// Perezoso: el cliente debe crearse después de Amplify.configure (index.js)
export const API = {
  graphql(operacion) {
    if (!cliente) cliente = generateClient();
    return cliente.graphql(operacion);
  },
};
