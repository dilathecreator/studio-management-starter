// Eğitmenler ve saatlik ücretleri.
import { request } from '../api.js';

export const getTrainers = (options) => request('/api/trainers/getTrainers', options);
export const getTrainerFee = (id, options) => request(`/api/trainers/getTrainerFee/${id}`, options);
export const updateTrainerFee = (id, hourlyFee) =>
  request(`/api/trainers/updateTrainerFee/${id}`, { method: 'PUT', body: { hourlyFee } });
export const createTrainer = (name, hourlyFee) =>
  request('/api/trainers/createTrainer', { method: 'POST', body: { name, hourlyFee } });
export const updateTrainer = (id, name, hourlyFee) =>
  request(`/api/trainers/updateTrainer/${id}`, { method: 'PUT', body: { name, hourlyFee } });
export const deleteTrainer = (id) => request(`/api/trainers/deleteTrainer/${id}`, { method: 'DELETE' });

// Her eğitmenin ücretini ekleyerek tam liste döndürür.
export async function getTrainersWithFees(options) {
  const trainers = await getTrainers(options);
  const fees = await Promise.all(trainers.map((trainer) => getTrainerFee(trainer.id, options)));
  return trainers.map((trainer, index) => ({ ...trainer, hourlyFee: fees[index].hourlyFee }));
}
