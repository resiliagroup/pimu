import React, { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, {
    ReduceMotion,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from 'react-native-reanimated';

import { colors, radius } from '../theme/tokens';

/** Hero visual for the BLE connect/sync sheet: mascot with a breathing ring. */
export function PetSyncHero({ size = 140 }: { size?: number }) {
    const ringScale = useSharedValue(1);
    const ringOpacity = useSharedValue(0.5);

    useEffect(() => {
        ringScale.value = withRepeat(
            withTiming(1.25, { duration: 1400, reduceMotion: ReduceMotion.System }),
            -1,
            true
        );
        ringOpacity.value = withRepeat(
            withTiming(0.15, { duration: 1400, reduceMotion: ReduceMotion.System }),
            -1,
            true
        );
    }, [ringScale, ringOpacity]);

    const ringStyle = useAnimatedStyle(() => ({
        transform: [{ scale: ringScale.value }],
        opacity: ringOpacity.value,
    }));

    return (
        <View style={[styles.frame, { width: size, height: size }]}>
            <Animated.View
                style={[
                    styles.ring,
                    {
                        width: size * 0.72,
                        height: size * 0.72,
                        borderRadius: radius.pill,
                    },
                    ringStyle,
                ]}
            />
            <Image
                source={require('../../assets/pimuko-animated.gif')}
                style={{ width: size * 0.55, height: size * 0.55 }}
                resizeMode="contain"
            />
        </View>
    );
}

const styles = StyleSheet.create({
    frame: {
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
    },
    ring: {
        position: 'absolute',
        borderWidth: 1,
        borderColor: colors.primary,
    },
});
