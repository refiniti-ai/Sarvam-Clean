import { Job, JobStatus, Role, User, Property, Client, Issue } from "./types";

// Helper for dynamic dates
const getRelativeDate = (diffDays: number) => {
    const d = new Date();
    d.setDate(d.getDate() + diffDays);
    return d.toISOString().split('T')[0];
};

const TODAY = getRelativeDate(0);
const TOMORROW = getRelativeDate(1);
const DAY_AFTER = getRelativeDate(2);
const YESTERDAY = getRelativeDate(-1);
const PAST_2 = getRelativeDate(-2);
const PAST_3 = getRelativeDate(-3);
const PAST_5 = getRelativeDate(-5);
const PAST_7 = getRelativeDate(-7);
const PAST_10 = getRelativeDate(-10);
const PAST_15 = getRelativeDate(-15);

export const MOCK_CLIENTS: Client[] = [
    { id: 'u4', name: 'Sam Client', email: 'sam@example.com', phone: '555-0101' }, 
    { id: 'c2', name: 'Linda Landlord', email: 'linda@example.com', phone: '555-0102' }
];

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Alice Admin', email: 'alice@sarvam.ops', phone: '555-1000', roles: [Role.ADMIN], availability: [], timezone: 'America/Phoenix' },
  { id: 'u2', name: 'Charlie Cleaner', email: 'charlie@sarvam.ops', phone: '555-1001', roles: [Role.CLEANER], availability: [TOMORROW], timezone: 'America/Phoenix' },
  { id: 'u3', name: 'Ian Inspector', email: 'ian@sarvam.ops', phone: '555-1002', roles: [Role.INSPECTOR, Role.CLEANER], availability: [], timezone: 'America/Phoenix' },
  { id: 'u4', name: 'Sam Client', email: 'sam@example.com', phone: '555-0101', roles: [Role.CLIENT], availability: [], timezone: 'America/Phoenix' },
];

export const MOCK_PROPERTIES: Property[] = [
  {
    id: 'p1', clientId: 'u4', name: 'Sunset Villa', address: '123 Ocean Dr, Malibu, CA',
    bedrooms: 4, bathrooms: 3, bedsCount: 5, bedTypes: "2 King, 2 Queen, 1 Twin", isPetFriendly: true, hasPool: true, hasPatio: true,
    doorCode: "4829", wifiName: "SunsetGuest", wifiPass: "waves123", instructions: "Alarm code 1234.",
    inventoryLocation: "Garage", inventoryAccess: "Lockbox",
    inventoryConfig: [{ itemId: 'inv1', name: 'Paper Towels', unit: 'Rolls' }, { itemId: 'inv2', name: 'Soap', unit: 'Bottles' }]
  },
  {
    id: 'p2', clientId: 'u4', name: 'Downtown Loft', address: '456 Main St, Los Angeles, CA',
    bedrooms: 1, bathrooms: 1, bedsCount: 1, bedTypes: "1 Queen", isPetFriendly: false, hasPool: false, hasPatio: false,
    doorCode: "9988", wifiName: "LoftNet", wifiPass: "dtla!", instructions: "Buzz #404.",
    inventoryLocation: "Cabinet", inventoryAccess: "Open",
    inventoryConfig: [{ itemId: 'inv1', name: 'Paper Towels', unit: 'Rolls' }]
  },
  {
    id: 'p3', clientId: 'c2', name: 'Mountain Cabin', address: '789 Pine Way, Big Bear, CA',
    bedrooms: 3, bathrooms: 2, bedsCount: 4, bedTypes: "1 King, 3 Bunk", isPetFriendly: true, hasPool: false, hasPatio: true,
    doorCode: "1234", wifiName: "CabinWiFi", wifiPass: "bear123", instructions: "Key under mat.",
    inventoryLocation: "Shed", inventoryAccess: "Keypad 0000",
    inventoryConfig: [{ itemId: 'inv3', name: 'Firewood', unit: 'Bundle' }]
  }
];

const generateJob = (id: string, propIdx: number, status: JobStatus, date: string, cleanerId: string = 'u2', isPaid: boolean = false): Job => {
    const prop = MOCK_PROPERTIES[propIdx];
    const client = MOCK_CLIENTS.find(c => c.id === prop.clientId)!;
    return {
        id,
        propertyId: prop.id,
        propertyName: prop.name,
        propertyAddress: prop.address,
        clientId: client.id,
        clientName: client.name,
        status,
        date,
        startTimePlanned: '11:00',
        dueTimePlanned: '15:00',
        payoutAmount: 100 + (propIdx * 20),
        clientChargeAmount: 150 + (propIdx * 30),
        assignedCleanerId: cleanerId,
        assignedInspectorId: 'u3',
        inventoryOverrides: [],
        checklist: [
            { id: `c-${id}-1`, text: 'Clean Main Area', requiresPhoto: true, requiresVideo: false, isCompleted: status === JobStatus.COMPLETED || status === JobStatus.INSPECTED || status === JobStatus.REPORT_PENDING || status === JobStatus.PAYMENT_PENDING },
            { id: `c-${id}-2`, text: 'Sanitize Bathroom', requiresPhoto: false, requiresVideo: false, isCompleted: status === JobStatus.COMPLETED || status === JobStatus.INSPECTED || status === JobStatus.REPORT_PENDING || status === JobStatus.PAYMENT_PENDING },
            { id: `c-${id}-3`, text: 'Check Damages', role: Role.INSPECTOR, requiresPhoto: true, requiresVideo: false, isCompleted: status === JobStatus.INSPECTED || status === JobStatus.COMPLETED }
        ],
        issues: status === JobStatus.REPORT_PENDING ? [{ id: `iss-${id}`, text: 'Broken glass', severity: 'LOW', createdAt: date, createdBy: cleanerId }] : [],
        media: { issuePhotos: [] },
        isClientPaid: isPaid,
        isCleanerPaid: isPaid,
        ...(status === JobStatus.COMPLETED || status === JobStatus.REPORT_PENDING || status === JobStatus.INSPECTED || status === JobStatus.PAYMENT_PENDING ? {
            startedAt: `${date}T11:05:00`,
            endedAt: `${date}T14:45:00`
        } : {})
    };
};

export const INITIAL_JOBS: Job[] = [
    // --- 10 PAST JOBS ---
    generateJob('j-past-1', 0, JobStatus.COMPLETED, PAST_15, 'u2', true),
    generateJob('j-past-2', 1, JobStatus.COMPLETED, PAST_10, 'u2', true),
    generateJob('j-past-3', 2, JobStatus.PAYMENT_PENDING, PAST_10, 'u2', false),
    generateJob('j-past-4', 0, JobStatus.INSPECTED, PAST_7, 'u2', false),
    generateJob('j-past-5', 1, JobStatus.SCHEDULED, PAST_7, 'u2', false), // MISSED JOB
    generateJob('j-past-6', 2, JobStatus.COMPLETED, PAST_5, 'u2', true),
    generateJob('j-past-7', 0, JobStatus.SCHEDULED, PAST_5, 'u2', false), // MISSED JOB
    generateJob('j-past-8', 1, JobStatus.CANCELLED, PAST_3, 'u2', false),
    generateJob('j-past-9', 2, JobStatus.COMPLETED, YESTERDAY, 'u2', true),
    generateJob('j-past-10', 0, JobStatus.REPORT_PENDING, YESTERDAY, 'u2', false),

    // --- 5 CURRENT JOBS (TODAY) ---
    generateJob('j-today-1', 1, JobStatus.ACTIVE, TODAY, 'u2', false), // Working now
    generateJob('j-today-2', 2, JobStatus.SCHEDULED, TODAY, 'u2', false), // Later today
    generateJob('j-today-3', 0, JobStatus.REPORT_PENDING, TODAY, 'u2', false), // Done waiting inspector
    generateJob('j-today-4', 1, JobStatus.SCHEDULED, TODAY, 'u2', false),
    generateJob('j-today-5', 2, JobStatus.REQUESTED, TODAY, '', false), // Unassigned

    // --- 5 UPCOMING JOBS ---
    generateJob('j-future-1', 0, JobStatus.SCHEDULED, TOMORROW, 'u2', false),
    generateJob('j-future-2', 1, JobStatus.SCHEDULED, TOMORROW, 'u2', false),
    generateJob('j-future-3', 2, JobStatus.SCHEDULED, DAY_AFTER, 'u2', false),
    generateJob('j-future-4', 0, JobStatus.SCHEDULED, DAY_AFTER, 'u2', false),
    generateJob('j-future-5', 1, JobStatus.SCHEDULED, getRelativeDate(3), 'u2', false),
];