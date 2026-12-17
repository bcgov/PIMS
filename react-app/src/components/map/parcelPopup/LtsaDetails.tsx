import { GridSubtitle, GridColumnPair } from '@/components/common/GridHelpers';
import { LtsaOrder } from '@/hooks/api/useLtsaApi';
import { formatMoney, dateFormatter } from '@/utilities/formatters';
import { Box, CircularProgress, Grid, Typography } from '@mui/material';
import React from 'react';

interface LtsaDetailsProps {
  ltsaData: LtsaOrder;
  isLoading: boolean;
  width?: string | number;
}

const LtsaDetails = (props: LtsaDetailsProps) => {
  const { ltsaData, isLoading, width } = props;

  if (isLoading) {
    return (
      <Box display="flex" justifyContent={'center'} paddingTop={'2em'} minWidth={width}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box minWidth={width} height={'300px'}>
      <Grid container gap={1}>
        {ltsaData && ltsaData.order ? (
          <>
            {/* TITLE DETAILS */}
            <GridSubtitle>Title Details</GridSubtitle>
            <GridColumnPair
              leftValue={'Title Number'}
              rightValue={ltsaData?.order.productOrderParameters.titleNumber}
              alignment="start"
            />
            <GridColumnPair
              leftValue={'Legal Description'}
              rightValue={
                ltsaData?.order.orderedProduct.fieldedData.descriptionsOfLand.at(0)
                  .fullLegalDescription
              }
              alignment="start"
            />
            <GridColumnPair
              leftValue={'Title Status'}
              rightValue={ltsaData?.order.status}
              alignment="start"
            />
            <GridColumnPair
              leftValue={'Sales History'}
              rightValue={formatMoney(
                parseInt(ltsaData?.order.orderedProduct.fieldedData.tombstone.marketValueAmount),
              )}
              alignment="start"
            />
            <GridColumnPair
              leftValue={'Application Received'}
              rightValue={dateFormatter(
                ltsaData?.order.orderedProduct.fieldedData.tombstone.applicationReceivedDate,
              )}
              alignment="start"
            />
            <GridColumnPair
              leftValue={'Entered On'}
              rightValue={dateFormatter(
                ltsaData?.order.orderedProduct.fieldedData.tombstone.enteredDate,
              )}
              alignment="start"
            />
            {/* OWNERSHIP */}
            <GridSubtitle>Ownership by Interest</GridSubtitle>
            <Grid container size={12}>
              <Grid size={2}>
                %
              </Grid>
              <Grid container size={10}>
                <Grid size={9}>
                  {'Owner(s)'}
                </Grid>
                <Grid size={3}>
                  {'Incorporation #'}
                </Grid>
              </Grid>
            </Grid>

            {ltsaData.order.orderedProduct.fieldedData.ownershipGroups.map((group, index) => (
              <Grid container key={index} size={12}>
                <Grid size={2}>
                  <Typography variant="smallTable">
                    {`${((parseFloat(group.interestFractionNumerator) / parseFloat(group.interestFractionDenominator)) * 100).toFixed(2)}%`}{' '}
                  </Typography>
                </Grid>
                <Grid container size={10}>
                  {ltsaData.order.orderedProduct.fieldedData.ownershipGroups
                    .at(index)
                    .titleOwners.map((owner, subindex) => (
                      <Grid container key={subindex} size={12}>
                        <Grid size={9}>
                          <Typography variant="smallTable">
                            {`${owner.lastNameOrCorpName1}${owner.givenName ? `, ${owner.givenName}` : ''}`}{' '}
                          </Typography>
                        </Grid>
                        <Grid size={3}>
                          <Typography variant="smallTable">{owner.incorporationNumber}</Typography>
                        </Grid>
                      </Grid>
                    ))}
                </Grid>
              </Grid>
            ))}

            {/* CHARGES */}
            <GridSubtitle>Charge Details</GridSubtitle>
            {ltsaData.order.orderedProduct.fieldedData.chargesOnTitle ? (
              <>
                <Grid container size={12}>
                  <Grid size={2}>
                    #
                  </Grid>
                  <Grid size={2}>
                    Status
                  </Grid>
                  <Grid size={2}>
                    Received
                  </Grid>
                  <Grid size={3}>
                    Transaction Type
                  </Grid>
                  <Grid size={3}>
                    Remarks
                  </Grid>
                </Grid>
                {ltsaData.order.orderedProduct.fieldedData.chargesOnTitle.map(
                  (chargeOnTitle, index) => (
                    <Grid key={index} container size={12}>
                      <Grid size={2}>
                        <Typography variant="smallTable">{chargeOnTitle.chargeNumber}</Typography>
                      </Grid>
                      <Grid size={2}>
                        <Typography variant="smallTable">{chargeOnTitle.status}</Typography>
                      </Grid>
                      <Grid size={2}>
                        <Typography variant="smallTable">
                          {dateFormatter(chargeOnTitle.charge.applicationReceivedDate)}
                        </Typography>
                      </Grid>
                      <Grid size={3}>
                        <Typography variant="smallTable">
                          {chargeOnTitle.charge.transactionType}
                        </Typography>
                      </Grid>
                      <Grid size={3}>
                        <Typography variant="smallTable">{chargeOnTitle.chargeRemarks}</Typography>
                      </Grid>
                    </Grid>
                  ),
                )}
              </>
            ) : (
              <Typography variant="caption">No charge information available.</Typography>
            )}
          </>
        ) : (
          <Typography variant="body2">No LTSA information available.</Typography>
        )}
      </Grid>
    </Box>
  );
};

export default LtsaDetails;
