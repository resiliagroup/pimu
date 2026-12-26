import React from 'react';
import Svg, { Ellipse } from 'react-native-svg';

import { colors } from '../theme/tokens';

/** The Pimuko mark, same geometry as public/favicon.svg on the web. */
export function BrandMark({
    size = 36,
    color = colors.primary,
}: {
    size?: number;
    /** Outline color. */
    color?: string;
}) {
    return (
        <Svg width={size} height={size} viewBox="5 7.8 22 19.6">
            <Ellipse cx={16} cy={17.6} rx={9.2} ry={8.2} fill="#7B6CFF" stroke={color} strokeWidth={1.6} />
            <Ellipse cx={12.6} cy={16.5} rx={1.7} ry={2.15} fill="#FFFFFF" />
            <Ellipse cx={19.4} cy={16.5} rx={1.7} ry={2.15} fill="#FFFFFF" />
        </Svg>
    );
}
