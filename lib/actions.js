'use server';

// Everything exported here can be called by ANY visitor, without logging in.
// Admin operations must go through /api/admin/*, which checks credentials.
import {
  getCampaigns, getCampaign, getDonations, getDonationsByCampaign,
  submitDonation, getStats, toPublicDonation,
} from './queries';

export async function srvGetCampaigns() { return await getCampaigns(); }
export async function srvGetCampaign(id) { return await getCampaign(String(id)); }

export async function srvGetDonations() { return (await getDonations()).map(toPublicDonation); }
export async function srvGetDonationsByCampaign(id) {
  return (await getDonationsByCampaign(String(id))).map(toPublicDonation);
}

const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export async function srvSubmitDonation(data) {
  const amount = Number(data?.amount);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000) {
    throw new Error('Invalid donation amount');
  }
  const anonymous = Boolean(data.anonymous);
  // Public donations always start as pending; only an admin can approve them.
  return await submitDonation({
    donorName: anonymous ? 'Anonymous' : text(data.donorName, 100),
    email: anonymous ? '' : text(data.email, 200).toLowerCase(),
    phone: anonymous ? '' : text(data.phone, 40),
    amount,
    campaignId: text(data.campaignId, 100),
    category: text(data.category, 40),
    donationType: text(data.donationType, 20),
    paymentMethod: text(data.paymentMethod, 20),
    message: text(data.message, 500),
    anonymous,
    status: 'pending',
  });
}

export async function srvGetStats() { return await getStats(); }
