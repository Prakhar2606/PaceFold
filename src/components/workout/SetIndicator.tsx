
import {
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { Check } from 'lucide-react-native';

interface SetIndicatorProps {
  currentSet: number;
  totalSets: number;
  completedSets: number;
}

export default function SetIndicator({
  currentSet,
  totalSets,
  completedSets,
}: SetIndicatorProps) {

  return (
    <View style={styles.container}>

      <Text style={styles.heading}>
        Set {currentSet} of {totalSets}
      </Text>

      <View style={styles.indicators}>

        {Array.from(
          { length: totalSets },
          (_, index) => {

            const setNumber = index + 1;

            const completed =
              setNumber <= completedSets;

            const active =
              setNumber === currentSet &&
              !completed;

            return (
              <View
                key={setNumber}
                style={[
                  styles.indicator,
                  completed && styles.completed,
                  active && styles.active,
                ]}
              >

                {completed ? (

                  <Check
                    size={20}
                    strokeWidth={3}
                    color="#101211"
                  />

                ) : (

                  <Text
                    style={[
                      styles.number,
                      active && styles.activeNumber,
                    ]}
                  >
                    {setNumber}
                  </Text>

                )}

              </View>
            );
          }
        )}

      </View>

      <Text style={styles.caption}>
        {completedSets} sets completed
        {' · '}
        {Math.max(0, totalSets - completedSets)}
        {' remaining'}
      </Text>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    alignItems: 'center',
    gap: 13,
  },

  heading: {
    color: '#F5F7F5',
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 23,
  },

  indicators: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },

  indicator: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#232725',
    borderWidth: 1,
    borderColor: '#343B34',
    alignItems: 'center',
    justifyContent: 'center',
  },

  completed: {
    backgroundColor: '#B6F43B',
    borderColor: '#B6F43B',
  },

  active: {
    backgroundColor: '#26391D',
    borderColor: '#B6F43B',
  },

  number: {
    color: '#8A948B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },

  activeNumber: {
    color: '#B6F43B',
  },

  caption: {
    color: '#A4AAA5',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },
});