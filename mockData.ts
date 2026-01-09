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
    inventoryConfig: [
      { itemId: 'inv1', name: 'Paper Towels', unit: 'Rolls' }, 
      { itemId: 'inv2', name: 'Soap', unit: 'Bottles' },
      { itemId: 'inv3', name: 'Shampoo', unit: 'Bottles' },
      { itemId: 'inv4', name: 'Toilet Paper', unit: 'Rolls' }
    ],
    customChecklist: [
      { id: 'p1-c1', text: 'Clean all kitchen surfaces and appliances', requiresPhoto: true, requiresVideo: false, isCompleted: false },
      { id: 'p1-c2', text: 'Vacuum and mop all floors', requiresPhoto: false, requiresVideo: false, isCompleted: false },
      { id: 'p1-c3', text: 'Clean and sanitize all bathrooms', requiresPhoto: true, requiresVideo: false, isCompleted: false },
      { id: 'p1-c4', text: 'Change all bed linens', requiresPhoto: false, requiresVideo: false, isCompleted: false },
      { id: 'p1-c5', text: 'Clean pool area and patio furniture', requiresPhoto: true, requiresVideo: false, isCompleted: false },
      { id: 'p1-c6', text: 'Check and refill all amenities', requiresPhoto: false, requiresVideo: false, isCompleted: false }
    ],
    status: 'ACTIVE',
    defaultClientPay: 250,
    defaultCleanerPay: 150,
    defaultInspectorPay: 75
  },
  {
    id: 'p2', clientId: 'u4', name: 'Downtown Loft', address: '456 Main St, Los Angeles, CA',
    bedrooms: 1, bathrooms: 1, bedsCount: 1, bedTypes: "1 Queen", isPetFriendly: false, hasPool: false, hasPatio: false,
    doorCode: "9988", wifiName: "LoftNet", wifiPass: "dtla!", instructions: "Buzz #404.",
    inventoryLocation: "Cabinet", inventoryAccess: "Open",
    inventoryConfig: [
      { itemId: 'inv1', name: 'Paper Towels', unit: 'Rolls' },
      { itemId: 'inv5', name: 'Coffee Pods', unit: 'Pods' },
      { itemId: 'inv6', name: 'Hand Soap', unit: 'Bottles' }
    ],
    customChecklist: [
      { id: 'p2-c1', text: 'Deep clean kitchen including microwave and fridge', requiresPhoto: true, requiresVideo: false, isCompleted: false },
      { id: 'p2-c2', text: 'Dust all surfaces and shelving', requiresPhoto: false, requiresVideo: false, isCompleted: false },
      { id: 'p2-c3', text: 'Clean bathroom and replace towels', requiresPhoto: true, requiresVideo: false, isCompleted: false },
      { id: 'p2-c4', text: 'Make bed with fresh linens', requiresPhoto: false, requiresVideo: false, isCompleted: false }
    ],
    status: 'ACTIVE',
    defaultClientPay: 120,
    defaultCleanerPay: 80,
    defaultInspectorPay: 40
  },
  {
    id: 'p3', clientId: 'c2', name: 'Mountain Cabin', address: '789 Pine Way, Big Bear, CA',
    bedrooms: 3, bathrooms: 2, bedsCount: 4, bedTypes: "1 King, 3 Bunk", isPetFriendly: true, hasPool: false, hasPatio: true,
    doorCode: "1234", wifiName: "CabinWiFi", wifiPass: "bear123", instructions: "Key under mat.",
    inventoryLocation: "Shed", inventoryAccess: "Keypad 0000",
    inventoryConfig: [
      { itemId: 'inv7', name: 'Firewood', unit: 'Bundle' },
      { itemId: 'inv8', name: 'Matches', unit: 'Box' },
      { itemId: 'inv9', name: 'Trash Bags', unit: 'Bags' },
      { itemId: 'inv10', name: 'Paper Towels', unit: 'Rolls' }
    ],
    customChecklist: [
      { id: 'p3-c1', text: 'Clean fireplace and remove ashes', requiresPhoto: true, requiresVideo: false, isCompleted: false },
      { id: 'p3-c2', text: 'Vacuum all carpeted areas', requiresPhoto: false, requiresVideo: false, isCompleted: false },
      { id: 'p3-c3', text: 'Clean both bathrooms thoroughly', requiresPhoto: true, requiresVideo: false, isCompleted: false },
      { id: 'p3-c4', text: 'Check and clean patio/deck area', requiresPhoto: true, requiresVideo: false, isCompleted: false },
      { id: 'p3-c5', text: 'Make all beds with fresh linens', requiresPhoto: false, requiresVideo: false, isCompleted: false },
      { id: 'p3-c6', text: 'Stock firewood near fireplace', requiresPhoto: false, requiresVideo: false, isCompleted: false },
      { id: 'p3-c7', text: 'Check for pet hair and clean if needed', requiresPhoto: false, requiresVideo: false, isCompleted: false }
    ],
    status: 'ACTIVE',
    defaultClientPay: 180,
    defaultCleanerPay: 110,
    defaultInspectorPay: 55
  }
];

const generateJob = (id: string, propIdx: number, status: JobStatus, date: string, cleanerId: string = 'u2', isPaid: boolean = false): Job => {
    const prop = MOCK_PROPERTIES[propIdx];
    const client = MOCK_CLIENTS.find(c => c.id === prop.clientId)!;
    
    // Generate checklist from property's customChecklist
    const isCompleted = status === JobStatus.COMPLETED || status === JobStatus.INSPECTED || status === JobStatus.REPORT_PENDING || status === JobStatus.PAYMENT_PENDING;
    const isInspectorCompleted = status === JobStatus.INSPECTED || status === JobStatus.COMPLETED;
    
    // Property-specific checklist items
    const propertyChecklist = (prop.customChecklist || []).map((item, idx) => ({
        ...item,
        id: `${id}-prop-${idx}`,
        isCompleted: isCompleted
    }));
    
    // Inspector checklist items (shared across all properties for the customer)
    const inspectorChecklist = [
        { id: `${id}-insp-1`, text: 'Check HVAC Filters', requiresPhoto: true, requiresVideo: false, isCompleted: isInspectorCompleted, role: Role.INSPECTOR },
        { id: `${id}-insp-2`, text: 'Verify Smoke Detectors', requiresPhoto: false, requiresVideo: true, isCompleted: isInspectorCompleted, role: Role.INSPECTOR },
        { id: `${id}-insp-3`, text: 'Inspect for Damages', requiresPhoto: true, requiresVideo: false, isCompleted: isInspectorCompleted, role: Role.INSPECTOR }
    ];
    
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
        payoutAmount: prop.defaultCleanerPay || 100,
        inspectorPayoutAmount: prop.defaultInspectorPay || 50,
        clientChargeAmount: prop.defaultClientPay || 150,
        assignedCleanerId: cleanerId,
        assignedInspectorId: 'u3',
        inventoryOverrides: [],
        checklist: [
            ...propertyChecklist,    // Property-specific items from customChecklist
            ...inspectorChecklist    // Inspector items (shared for customer)
        ],
        issues: status === JobStatus.REPORT_PENDING ? [{ id: `iss-${id}`, text: 'Broken glass', severity: 'LOW', createdAt: date, createdBy: cleanerId }] : [],
        media: { issuePhotos: [] },
        isClientPaid: isPaid,
        isCleanerPaid: isPaid,
        isInspectorPaid: isPaid,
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