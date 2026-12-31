// engine21 (coordinator): rotations read back from a matrix use the same choice as the constraints (engine18): of the two equivalent
// X,Y,Z angle sets, the one with the smallest sum of squares, the free pair split evenly at Y = +-90. Measured in Softimage:
// Rotate 0,100,0 absolute global reads back (0,100,0); (170,10,170) reads back (-10,170,-10); (-170,-20,140) reads back (10,-160,-40).
{const _eul21=eul20;eul20=function(M,prev){return minNorm18(_eul21(M,prev))}}
