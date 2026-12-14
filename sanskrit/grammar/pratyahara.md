[ty] <https://trikayoga.org/>
[tg] <ty:grammar/>
[tp] <ty:phonemes/>
[gss] <tg:awWADyAyI/>

## Pratyahara

At the end of each sutra, the **stop-it** {=gss:Stop .Class label} is added to the last consonant. Then they are used as the *stop-it marker* {=gss:stopItMarker .rdf:Property !range label} to mark the end of a **Pratyāhāra** {=tg:Pratyahara .Class ?domain label} - `An abbreviated phoneme-class symbol denoting a contiguous slice of the Śivasūtras from an initial sound up to a stop-it marker.` {comment}

**Pratyahara Shape** {=gss:pratyaharaShape .sh:NodeShape label} expects each [pratyahara] {+tg:Pratyahara ?sh:targetClass} to have a [start] {+gss:startRule ?sh:property sh:name} and an [end] {+gss:endRule ?sh:property sh:name}. **Starts on phoneme** {=gss:startRule .sh:PropertyShape label} expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [start] {+gss:startNode ?sh:path}, would report `Pratyahara must have a single start` {sh:message}. **Ends on stop** {=gss:endRule .sh:PropertyShape label} expects exactly [1] {sh:minCount sh:maxCount ^^xsd:integer} [end] {+gss:stopItMarker ?sh:path}, would report `Pratyahara must have a single end` {sh:message}.

## 14 groups of shorthands

Ending on *ṇ* in sutra 1: **aṇ (early)** {=gss:aR1 .tg:Pratyahara label} from [a] {+gss:a1 ?gss:startNode} to [ṇ] {+gss:a1#R ?gss:stopItMarker}. 

Ending on *k* in sutra 2: **ak** {=gss:ak .tg:Pratyahara label @sa-Latn} from [a] {+gss:a1 ?gss:startNode} to [k] {+gss:f2#k ?gss:stopItMarker}, **ik** {=gss:ik .tg:Pratyahara label @sa-Latn} from [i] {+gss:a1#i ?gss:startNode} to [k] {+gss:f2#k ?gss:stopItMarker}, **uk** {=gss:uk .tg:Pratyahara label @sa-Latn} from [u] {+gss:a1#u ?gss:startNode} to [k] {+gss:f2#k ?gss:stopItMarker}.

Ending on *ṅ* in sutra 3: **eṅ** {=gss:eN .tg:Pratyahara label @sa-Latn} from [e] {+gss:e3 ?gss:startNode} to [ṅ] {+gss:e3#N ?gss:stopItMarker}.

Ending on *c* in sutra 4: **ac** {=gss:ac .tg:Pratyahara label @sa-Latn} from [a] {+gss:a1 ?gss:startNode} to [c] {+gss:E4#c ?gss:stopItMarker}, **ic** {=gss:ic .tg:Pratyahara label @sa-Latn} from [i] {+gss:a1#i ?gss:startNode} to [c] {+gss:E4#c ?gss:stopItMarker}, **ec** {=gss:ec .tg:Pratyahara label @sa-Latn} from [e] {+gss:e3 ?gss:startNode} to [c] {+gss:E4#c ?gss:stopItMarker}, **aic** {=gss:EC .tg:Pratyahara label @sa-Latn} from [ai] {+gss:E4 ?gss:startNode} to [c] {+gss:E4#c ?gss:stopItMarker}.

Ending on *ṭ* in sutra 5: **aṭ** {=gss:aw .tg:Pratyahara label @sa-Latn} from [a] {+gss:a1 ?gss:startNode} to [ṭ] {+gss:h5#w5 ?gss:stopItMarker}, **iṭ** {=gss:iw .tg:Pratyahara label @sa-Latn} from [i] {+gss:a1#i ?gss:startNode} to [ṭ] {+gss:h5#w5 ?gss:stopItMarker}.

Ending on *ṇ* in sutra 6: **aṇ (late)** {=gss:aR6 .tg:Pratyahara label} from [a] {+gss:a1 ?gss:startNode} to [ṇ] {+gss:l6#R6 ?gss:stopItMarker}, **iṇ** {=gss:iR .tg:Pratyahara label @sa-Latn} from [i] {+gss:a1#i ?gss:startNode} to [ṇ] {+gss:l6#R6 ?gss:stopItMarker}, **yaṇ** {=gss:yaR .tg:Pratyahara label @sa-Latn} from [ya] {+gss:h5#y ?gss:startNode} to [ṇ] {+gss:l6#R6 ?gss:stopItMarker}.

Ending on *m* in sutra 7: **am** {=gss:am .tg:Pratyahara label @sa-Latn} from [a] {+gss:a1 ?gss:startNode} to [m] {+gss:Y7#m7 ?gss:stopItMarker}, **yam** {=gss:yam .tg:Pratyahara label @sa-Latn} from [y] {+gss:h5#y ?gss:startNode} to [m] {+gss:Y7#m7 ?gss:stopItMarker}, **ṅam** {=gss:Nam .tg:Pratyahara label @sa-Latn} from [ṅ] {+gss:Y7#N ?gss:startNode} to [m] {+gss:Y7#m7 ?gss:stopItMarker}, **ñam** {=gss:Yam .tg:Pratyahara label @sa-Latn} from [ñ] {+gss:Y7 ?gss:startNode} to [m] {+gss:Y7#m7 ?gss:stopItMarker}.

Ending on *ñ* in sutra 8: **yañ** {=gss:yaY .tg:Pratyahara label @sa-Latn} from [y] {+gss:h5#y ?gss:startNode} to [ñ] {+gss:J8#Y8 ?gss:stopItMarker}.

Ending on *ṣ* in sutra 9: **jhaṣ** {=gss:Jaz .tg:Pratyahara label @sa-Latn} from [jha] {+gss:J8 ?gss:startNode} to [ṣ] {+gss:G9#z9 ?gss:stopItMarker}, **bhaṣ** {=gss:Baz .tg:Pratyahara label @sa-Latn} from [bha] {+gss:J8#B ?gss:startNode} to [ṣ] {+gss:G9#z9 ?gss:stopItMarker}.

Ending on *ś* in sutra 10: **aś** {=gss:aS .tg:Pratyahara label @sa-Latn} from [a] {+gss:a1 ?gss:startNode} to [ś] {+gss:j10#S10 ?gss:stopItMarker}, **haś** {=gss:haS .tg:Pratyahara label @sa-Latn} from [ha] {+gss:h5 ?gss:startNode} to [ś] {+gss:j10#S10 ?gss:stopItMarker}, **vaś** {=gss:vaS .tg:Pratyahara label @sa-Latn} from [va] {+gss:h5#v ?gss:startNode} to [ś] {+gss:j10#S10 ?gss:stopItMarker}, **jhaś** {=gss:JaS .tg:Pratyahara label @sa-Latn} from [jha] {+gss:J8 ?gss:startNode} to [ś] {+gss:j10#S10 ?gss:stopItMarker}, **jaś** {=gss:jaS .tg:Pratyahara label @sa-Latn} from [ja] {+gss:j10 ?gss:startNode} to [ś] {+gss:j10#S10 ?gss:stopItMarker}, **baś** {=gss:baS .tg:Pratyahara label @sa-Latn} from [ba] {+gss:j10#b ?gss:startNode} to [ś] {+gss:j10#S10 ?gss:stopItMarker}.

Ending on *v* in sutra 11: **chav** {=gss:Cav .tg:Pratyahara label @sa-Latn} from [ch] {+gss:K11#c ?gss:startNode} to [v] {+gss:K11#v11 ?gss:stopItMarker}.

Ending on *y* in sutra 12: **yay** {=gss:yay .tg:Pratyahara label @sa-Latn} from [y] {+gss:h5#y ?gss:startNode} to [y] {+gss:k12#y12 ?gss:stopItMarker}. **may** {=gss:may .tg:Pratyahara label @sa-Latn} from [m] {+gss:Y7#m ?gss:startNode} to [y] {+gss:k12#y12 ?gss:stopItMarker}. **jhay** {=gss:Jay .tg:Pratyahara label @sa-Latn} from [jha] {+gss:J8 ?gss:startNode} to [y] {+gss:k12#y12 ?gss:stopItMarker}. **khay** {=gss:Kay .tg:Pratyahara label @sa-Latn} from [kha] {+gss:K11 ?gss:startNode} to [y] {+gss:k12#y12 ?gss:stopItMarker}. **cay** {=gss:cay .tg:Pratyahara label @sa-Latn} from [cha] {+gss:K11#c ?gss:startNode} to [y] {+gss:k12#y12 ?gss:stopItMarker}.

Ending on *r* in sutra 13: **yar** {=gss:yar .tg:Pratyahara label @sa-Latn} from [y] {+gss:h5#y ?gss:startNode} to [r] {+gss:S13#r13 ?gss:stopItMarker}. **jhar** {=gss:Jar .tg:Pratyahara label @sa-Latn} from [jha] {+gss:J8 ?gss:startNode} to [r] {+gss:S13#r13 ?gss:stopItMarker}. **khar** {=gss:Kar .tg:Pratyahara label @sa-Latn} from [kha] {+gss:K11 ?gss:startNode} to [r] {+gss:S13#r13 ?gss:stopItMarker}. **car** {=gss:car .tg:Pratyahara label @sa-Latn} from [cha] {+gss:K11#c ?gss:startNode} to [r] {+gss:S13#r13 ?gss:stopItMarker}. **śar** {=gss:Sar .tg:Pratyahara label @sa-Latn} from [ś] {+gss:S13 ?gss:startNode} to [r] {+gss:S13#r13 ?gss:stopItMarker}.

Ending on *l* in sutra 14: **al** {=gss:al .tg:Pratyahara label @sa-Latn} from [a] {+gss:a1 ?gss:startNode} to [l] {+gss:h14#l14 ?gss:stopItMarker}. **hal** {=gss:hal .tg:Pratyahara label @sa-Latn} from [ha] {+gss:h5 ?gss:startNode} to [l] {+gss:h14#l14 ?gss:stopItMarker}. **val** {=gss:val .tg:Pratyahara label @sa-Latn} from [va] {+gss:h5#v ?gss:startNode} to [l] {+gss:h14#l14 ?gss:stopItMarker}. **ral** {=gss:ral .tg:Pratyahara label @sa-Latn} from [ra] {+gss:h5#r ?gss:startNode} to [l] {+gss:h14#l14 ?gss:stopItMarker}. **jhal** {=gss:Jal .tg:Pratyahara label @sa-Latn} from [jha] {+gss:J8 ?gss:startNode} to [l] {+gss:h14#l14 ?gss:stopItMarker}. **śal** {=gss:Sal .tg:Pratyahara label @sa-Latn} from [ś] {+gss:S13 ?gss:startNode} to [l] {+gss:h14#l14 ?gss:stopItMarker}.

{=}


