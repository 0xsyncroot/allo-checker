import { ConnectResponse, PointsResponse } from './types';

const API_KEY = 'UP-0d9ed54694abdac60fd23b74';
const BASE_URL = 'https://api.upshot.xyz/v2/allora';

const headers = {
  'Content-Type': 'application/json',
  'x-api-key': API_KEY,
};

export async function connectWallet(address: string): Promise<ConnectResponse> {
  const isAlloraAddress = address.startsWith('allo');
  
  const response = await fetch(`${BASE_URL}/users/connect`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      allora_address: isAlloraAddress ? address : null,
      evm_address: isAlloraAddress ? null : address,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to connect wallet: ${response.statusText}`);
  }

  return response.json();
}

export async function getPoints(userId: string): Promise<PointsResponse> {
  const response = await fetch(`${BASE_URL}/points/${userId}`, {
    method: 'GET',
    headers,
  });

  if (!response.ok) {
    throw new Error(`Failed to get points: ${response.statusText}`);
  }

  return response.json();
}

