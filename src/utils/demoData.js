import { v4 as uuidv4 } from 'uuid';
import { PHASES, TRANSACTION_TYPES } from '../context/WheelContext';

/**
 * Generate a realistic demo wheel for AAPL showing a complete wheel cycle
 * This demonstrates the value of the app to new users
 */
export function generateDemoWheel() {
    const wheelId = uuidv4();
    const now = new Date();

    // Create realistic transaction dates going back 3 months
    const getDate = (daysAgo) => {
        const date = new Date(now);
        date.setDate(date.getDate() - daysAgo);
        return date.toISOString();
    };

    return {
        id: wheelId,
        ticker: 'AAPL',
        createdAt: getDate(90),
        phase: PHASES.SELLING_CALL, // Currently in covered call phase
        contracts: 1,
        assignmentPrice: 180, // Assigned at $180
        notes: 'Demo wheel - showing a realistic AAPL wheel cycle',
        transactions: [
            // Phase 1: Sold 3 puts before assignment
            {
                id: uuidv4(),
                type: TRANSACTION_TYPES.SELL_PUT,
                strikePrice: 175,
                premium: 2.50,
                contracts: 1,
                date: getDate(90),
                expirationDate: getDate(83)
            },
            {
                id: uuidv4(),
                type: TRANSACTION_TYPES.PUT_EXPIRED,
                contracts: 1,
                date: getDate(83)
            },
            {
                id: uuidv4(),
                type: TRANSACTION_TYPES.SELL_PUT,
                strikePrice: 177.50,
                premium: 3.00,
                contracts: 1,
                date: getDate(76),
                expirationDate: getDate(69)
            },
            {
                id: uuidv4(),
                type: TRANSACTION_TYPES.PUT_EXPIRED,
                contracts: 1,
                date: getDate(69)
            },
            {
                id: uuidv4(),
                type: TRANSACTION_TYPES.SELL_PUT,
                strikePrice: 180,
                premium: 3.50,
                contracts: 1,
                date: getDate(62),
                expirationDate: getDate(55)
            },
            // Got assigned
            {
                id: uuidv4(),
                type: TRANSACTION_TYPES.ASSIGNED,
                strikePrice: 180,
                contracts: 1,
                date: getDate(55)
            },
            // Phase 3: Selling covered calls
            {
                id: uuidv4(),
                type: TRANSACTION_TYPES.SELL_CALL,
                strikePrice: 185,
                premium: 2.00,
                contracts: 1,
                date: getDate(48),
                expirationDate: getDate(41)
            },
            {
                id: uuidv4(),
                type: TRANSACTION_TYPES.CALL_EXPIRED,
                contracts: 1,
                date: getDate(41)
            },
            {
                id: uuidv4(),
                type: TRANSACTION_TYPES.SELL_CALL,
                strikePrice: 187.50,
                premium: 2.50,
                contracts: 1,
                date: getDate(34),
                expirationDate: getDate(27)
            },
            {
                id: uuidv4(),
                type: TRANSACTION_TYPES.CALL_EXPIRED,
                contracts: 1,
                date: getDate(27)
            },
            {
                id: uuidv4(),
                type: TRANSACTION_TYPES.SELL_CALL,
                strikePrice: 190,
                premium: 1.75,
                contracts: 1,
                date: getDate(20),
                expirationDate: getDate(13)
            }
        ]
    };
}

/**
 * Generate a second demo wheel for AMD in put-selling phase
 */
export function generateDemoWheelAMD() {
    const wheelId = uuidv4();
    const now = new Date();

    const getDate = (daysAgo) => {
        const date = new Date(now);
        date.setDate(date.getDate() - daysAgo);
        return date.toISOString();
    };

    return {
        id: wheelId,
        ticker: 'AMD',
        createdAt: getDate(30),
        phase: PHASES.SELLING_PUT,
        contracts: 1,
        assignmentPrice: null,
        notes: 'Demo wheel - AMD in put selling phase',
        transactions: [
            {
                id: uuidv4(),
                type: TRANSACTION_TYPES.SELL_PUT,
                strikePrice: 115,
                premium: 3.25,
                contracts: 1,
                date: getDate(30),
                expirationDate: getDate(23)
            },
            {
                id: uuidv4(),
                type: TRANSACTION_TYPES.PUT_EXPIRED,
                contracts: 1,
                date: getDate(23)
            },
            {
                id: uuidv4(),
                type: TRANSACTION_TYPES.SELL_PUT,
                strikePrice: 118,
                premium: 2.80,
                contracts: 1,
                date: getDate(16),
                expirationDate: getDate(9)
            },
            {
                id: uuidv4(),
                type: TRANSACTION_TYPES.PUT_EXPIRED,
                contracts: 1,
                date: getDate(9)
            },
            {
                id: uuidv4(),
                type: TRANSACTION_TYPES.SELL_PUT,
                strikePrice: 120,
                premium: 3.50,
                contracts: 1,
                date: getDate(2),
                expirationDate: getDate(-5) // Expires next week
            }
        ]
    };
}

/**
 * Get all demo wheels
 */
export function getAllDemoWheels() {
    return [generateDemoWheel(), generateDemoWheelAMD()];
}
