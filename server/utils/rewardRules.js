const REWARDS = [
    {
        key: 'SWE-10',
        description: 'Nutri Fruit Delight Coupon - 10% Off',
        weight: 50,
    },
    {
        key: 'BOGO-SM',
        description: 'Nutri Delight - Buy 1 Get 1 Free Smoothie',
        weight: 30,
    },
    {
        key: 'FREE-JU',
        description: 'Nutri Delight - Free Juice Bottle',
        weight: 15,
    },
    {
        key: 'GIFT-MG',
        description: 'Super Prize - Nutri Delight Mascot Mug',
        weight: 5,
    },
];

export const rollReward = () => {
    const totalWeight = REWARDS.reduce((acc, r) => acc + r.weight, 0);
    let random = Math.floor(Math.random() * totalWeight);

    for (const reward of REWARDS) {
        if (random < reward.weight) {
            return reward;
        }
        random -= reward.weight;
    }
    return REWARDS[0]; // fallback
};
